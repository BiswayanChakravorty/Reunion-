import React, { useEffect, useRef, useState } from 'react';
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Users,
} from 'lucide-react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { CallSessionDoc } from '../lib/types';
import { RTC_ICE_SERVERS } from '../lib/constants';

interface VideoCallRailProps {
  roomId: string;
  user: User;
  partnerName: string;
}

export function VideoCallRail({
  roomId,
  user,
  partnerName,
}: VideoCallRailProps) {
  const [callState, setCallState] = useState<
    'idle' | 'calling' | 'incoming' | 'connected'
  >('idle');
  const [incomingSession, setIncomingSession] = useState<CallSessionDoc | null>(
    null
  );
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [mediaError, setMediaError] = useState('');
  const [busy, setBusy] = useState(false);

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const unsubCandidatesRef = useRef<(() => void)[]>([]);

  const callDocRef = doc(db, 'rooms', roomId, 'calls', 'active');

  const cleanupPeer = () => {
    unsubCandidatesRef.current.forEach((fn) => fn());
    unsubCandidatesRef.current = [];
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
    setMicOn(true);
    setCamOn(true);
  };

  // Watch signaling state for incoming calls or remote hangup
  useEffect(() => {
    const unsub = onSnapshot(
      callDocRef,
      (snap) => {
        if (!snap.exists()) {
          setIncomingSession(null);
          return;
        }
        const data = snap.data() as CallSessionDoc;
        if (data.status === 'ended') {
          setIncomingSession(null);
          if (callState !== 'idle') {
            cleanupPeer();
            setCallState('idle');
          }
          return;
        }
        if (data.status === 'calling' && data.callerId !== user.uid && callState === 'idle') {
          setIncomingSession(data);
          setCallState('incoming');
        }
        if (
          data.status === 'connected' &&
          data.callerId === user.uid &&
          data.answer &&
          pcRef.current &&
          !pcRef.current.currentRemoteDescription
        ) {
          pcRef.current
            .setRemoteDescription(new RTCSessionDescription(data.answer))
            .then(() => setCallState('connected'))
            .catch((e) => console.error('Failed setting remote answer:', e));
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, `rooms/${roomId}/calls/active`);
      }
    );
    return () => {
      unsub();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, user.uid, callState]);

  useEffect(() => {
    return () => {
      cleanupPeer();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const acquireLocalMedia = async (): Promise<MediaStream | null> => {
    setMediaError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setMediaError('Video calling requires a modern browser with camera access.');
      return null;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 } },
        audio: true,
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
      return stream;
    } catch {
      try {
        // Fallback to audio-only if webcam is missing or denied
        const audioOnly = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: false,
        });
        localStreamRef.current = audioOnly;
        setCamOn(false);
        setMediaError('Camera unavailable — continuing with voice only.');
        return audioOnly;
      } catch {
        setMediaError(
          'Microphone and camera access were blocked. Allow permissions in your browser address bar to join the call.'
        );
        return null;
      }
    }
  };

  const clearCandidateSubcollection = async (subName: string) => {
    const snap = await getDocs(
      collection(db, 'rooms', roomId, 'calls', 'active', subName)
    );
    await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
  };

  const setupPeerConnection = (stream: MediaStream): RTCPeerConnection => {
    const pc = new RTCPeerConnection(RTC_ICE_SERVERS);
    const remoteStream = new MediaStream();

    stream.getTracks().forEach((track) => pc.addTrack(track, stream));

    pc.ontrack = (event) => {
      event.streams[0].getTracks().forEach((track) => {
        remoteStream.addTrack(track);
      });
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = remoteStream;
      }
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') {
        setCallState('connected');
      } else if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        setCallState('idle');
      }
    };

    pcRef.current = pc;
    return pc;
  };

  const handleStartCall = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const stream = await acquireLocalMedia();
      if (!stream) return;

      await clearCandidateSubcollection('offerCandidates').catch(() => {});
      await clearCandidateSubcollection('answerCandidates').catch(() => {});

      const pc = setupPeerConnection(stream);
      const offerCandidatesCol = collection(
        db,
        'rooms',
        roomId,
        'calls',
        'active',
        'offerCandidates'
      );
      const answerCandidatesCol = collection(
        db,
        'rooms',
        roomId,
        'calls',
        'active',
        'answerCandidates'
      );

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          addDoc(offerCandidatesCol, {
            candidate: event.candidate.candidate,
            sdpMid: event.candidate.sdpMid ?? null,
            sdpMLineIndex: event.candidate.sdpMLineIndex ?? null,
            senderId: user.uid,
            createdAt: serverTimestamp(),
          }).catch(() => {});
        }
      };

      const offerDescription = await pc.createOffer();
      await pc.setLocalDescription(offerDescription);

      await setDoc(callDocRef, {
        callerId: user.uid,
        callerName: (user.displayName || 'Partner').slice(0, 80),
        status: 'calling',
        offer: {
          type: offerDescription.type,
          sdp: offerDescription.sdp || '',
        },
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const unsubAnswers = onSnapshot(
        answerCandidatesCol,
        (snapshot) => {
          snapshot.docChanges().forEach((change) => {
            if (change.type === 'added') {
              const data = change.doc.data();
              if (data.candidate && pcRef.current?.remoteDescription) {
                pcRef.current
                  .addIceCandidate(
                    new RTCIceCandidate({
                      candidate: data.candidate,
                      sdpMid: data.sdpMid,
                      sdpMLineIndex: data.sdpMLineIndex,
                    })
                  )
                  .catch(() => {});
              }
            }
          });
        },
        (error) => {
          handleFirestoreError(
            error,
            OperationType.LIST,
            `rooms/${roomId}/calls/active/answerCandidates`
          );
        }
      );
      unsubCandidatesRef.current.push(unsubAnswers);
      setCallState('calling');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `rooms/${roomId}/calls/active`);
    } finally {
      setBusy(false);
    }
  };

  const handleJoinCall = async () => {
    if (busy || !incomingSession?.offer) return;
    setBusy(true);
    try {
      const stream = await acquireLocalMedia();
      if (!stream) return;

      const pc = setupPeerConnection(stream);
      const offerCandidatesCol = collection(
        db,
        'rooms',
        roomId,
        'calls',
        'active',
        'offerCandidates'
      );
      const answerCandidatesCol = collection(
        db,
        'rooms',
        roomId,
        'calls',
        'active',
        'answerCandidates'
      );

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          addDoc(answerCandidatesCol, {
            candidate: event.candidate.candidate,
            sdpMid: event.candidate.sdpMid ?? null,
            sdpMLineIndex: event.candidate.sdpMLineIndex ?? null,
            senderId: user.uid,
            createdAt: serverTimestamp(),
          }).catch(() => {});
        }
      };

      await pc.setRemoteDescription(new RTCSessionDescription(incomingSession.offer));
      const answerDescription = await pc.createAnswer();
      await pc.setLocalDescription(answerDescription);

      await updateDoc(callDocRef, {
        calleeId: user.uid,
        status: 'connected',
        answer: {
          type: answerDescription.type,
          sdp: answerDescription.sdp || '',
        },
        updatedAt: serverTimestamp(),
      });

      const unsubOffers = onSnapshot(
        offerCandidatesCol,
        (snapshot) => {
          snapshot.docChanges().forEach((change) => {
            if (change.type === 'added') {
              const data = change.doc.data();
              if (data.candidate && pcRef.current) {
                pcRef.current
                  .addIceCandidate(
                    new RTCIceCandidate({
                      candidate: data.candidate,
                      sdpMid: data.sdpMid,
                      sdpMLineIndex: data.sdpMLineIndex,
                    })
                  )
                  .catch(() => {});
              }
            }
          });
        },
        (error) => {
          handleFirestoreError(
            error,
            OperationType.LIST,
            `rooms/${roomId}/calls/active/offerCandidates`
          );
        }
      );
      unsubCandidatesRef.current.push(unsubOffers);
      setCallState('connected');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `rooms/${roomId}/calls/active`);
    } finally {
      setBusy(false);
    }
  };

  const handleEndCall = async () => {
    cleanupPeer();
    setCallState('idle');
    setIncomingSession(null);
    try {
      await updateDoc(callDocRef, {
        status: 'ended',
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Ignore if call doc was not yet created
    }
  };

  const toggleMic = () => {
    const next = !micOn;
    localStreamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = next;
    });
    setMicOn(next);
  };

  const toggleCam = () => {
    const next = !camOn;
    localStreamRef.current?.getVideoTracks().forEach((t) => {
      t.enabled = next;
    });
    setCamOn(next);
  };

  return (
    <div className="bg-[#F2E9E4] border border-[#E0D0C8] rounded-xl p-4">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="font-display text-base text-[#2A1E1C]">
          Live Video Call
        </span>
        <span className="text-xs text-[#6C5A55]">
          {callState === 'connected'
            ? 'Connected'
            : callState === 'calling'
            ? 'Ringing'
            : callState === 'incoming'
            ? 'Incoming'
            : 'Ready'}
        </span>
      </div>

      {/* Remote & Local Video Stage */}
      <div className="space-y-2.5">
        <div className="relative aspect-video rounded-lg overflow-hidden bg-[#2A1E1C] border border-[#E0D0C8]">
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className={`w-full h-full object-cover ${
              callState === 'connected' ? 'block' : 'hidden'
            }`}
          />
          {callState !== 'connected' && (
            <div className="w-full h-full flex flex-col items-center justify-center px-4 text-center text-[#E9DDD6]">
              <Users className="w-5 h-5 mb-1.5 opacity-60" />
              <p className="text-xs">
                {callState === 'calling'
                  ? `Waiting for ${partnerName} to join...`
                  : callState === 'incoming'
                  ? `${incomingSession?.callerName || partnerName} is calling`
                  : `${partnerName}'s video appears here`}
              </p>
            </div>
          )}

          {/* Picture-in-picture self view when in call */}
          <div
            className={`absolute bottom-2 right-2 w-24 aspect-video rounded-md overflow-hidden border border-[#FAF6F1]/50 bg-[#3B2B28] ${
              callState === 'idle' || callState === 'incoming' ? 'hidden' : 'block'
            }`}
          >
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover -scale-x-100"
            />
          </div>
        </div>

        {/* Call controls */}
        {callState === 'idle' && (
          <button
            type="button"
            onClick={handleStartCall}
            disabled={busy}
            className="w-full py-2.5 px-4 bg-[#2A1E1C] text-[#FAF6F1] text-xs font-medium rounded-lg hover:bg-[#3B2B28] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Start Video Call</span>
          </button>
        )}

        {callState === 'incoming' && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleJoinCall}
              disabled={busy}
              className="py-2.5 px-3 bg-[#965B67] text-[#FAF6F1] text-xs font-medium rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Join Call</span>
            </button>
            <button
              type="button"
              onClick={handleEndCall}
              className="py-2.5 px-3 bg-white border border-[#E0D0C8] text-[#4A3B37] text-xs font-medium rounded-lg hover:bg-[#FAF6F1] transition-colors flex items-center justify-center gap-1.5"
            >
              <PhoneOff className="w-3.5 h-3.5" />
              <span>Decline</span>
            </button>
          </div>
        )}

        {(callState === 'calling' || callState === 'connected') && (
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={toggleMic}
              aria-label={micOn ? 'Mute microphone' : 'Unmute microphone'}
              className={`py-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1 transition-colors ${
                micOn
                  ? 'bg-white border-[#E0D0C8] text-[#2A1E1C]'
                  : 'bg-[#EBD8DC] border-[#B97E8A] text-[#2A1E1C]'
              }`}
            >
              {micOn ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
              <span>{micOn ? 'Mic' : 'Muted'}</span>
            </button>
            <button
              type="button"
              onClick={toggleCam}
              aria-label={camOn ? 'Turn camera off' : 'Turn camera on'}
              className={`py-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1 transition-colors ${
                camOn
                  ? 'bg-white border-[#E0D0C8] text-[#2A1E1C]'
                  : 'bg-[#EBD8DC] border-[#B97E8A] text-[#2A1E1C]'
              }`}
            >
              {camOn ? (
                <Video className="w-3.5 h-3.5" />
              ) : (
                <VideoOff className="w-3.5 h-3.5" />
              )}
              <span>{camOn ? 'Cam' : 'Off'}</span>
            </button>
            <button
              type="button"
              onClick={handleEndCall}
              aria-label="End call"
              className="py-2 rounded-lg bg-[#965B67] text-[#FAF6F1] text-xs font-medium flex items-center justify-center gap-1 hover:opacity-90 transition-opacity"
            >
              <PhoneOff className="w-3.5 h-3.5" />
              <span>End</span>
            </button>
          </div>
        )}

        {mediaError && (
          <p className="text-[11px] text-[#965B67] leading-relaxed">
            {mediaError}
          </p>
        )}
      </div>
    </div>
  );
}
