import { useState, useEffect, useRef, useCallback } from 'react';
import {
  StreamVideoClient,
  StreamVideo,
  StreamCall,
  useCallStateHooks,
} from '@stream-io/video-react-sdk';

export function useStream() {
  const clientRef = useRef(null);
  const callRef = useRef(null);
  const [localVideoTrack, setLocalVideoTrack] = useState(null);
  const [localAudioTrack, setLocalAudioTrack] = useState(null);
  const [remoteUsers, setRemoteUsers] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [streamError, setStreamError] = useState('');
  const [callState, setCallState] = useState(null);

  const join = useCallback(async ({ apiKey, token, channelName, uid }) => {
    setStreamError('');
    try {
      // Create Stream client
      const client = new StreamVideoClient({
        apiKey,
        user: { id: uid },
        token,
      });
      clientRef.current = client;

      // Create and join the call
      const call = client.call('default', channelName);
      callRef.current = call;

      await call.join({ create: false });

      // Enable camera and microphone
      await call.camera.enable();
      await call.microphone.enable();

      // Set local tracks (Stream handles this differently)
      setLocalVideoTrack({ enabled: true, call });
      setLocalAudioTrack({ enabled: true, call });

      // Subscribe to participant changes
      call.state.participants$.subscribe((participants) => {
        const remote = participants.filter(p => !p.isLocalParticipant);
        setRemoteUsers(remote.map(p => ({
          uid: p.userId,
          videoTrack: p.videoStream,
          audioTrack: p.audioStream,
          participant: p
        })));
      });

      setCallState(call.state);
      setIsConnected(true);
    } catch (err) {
      console.error('Stream join error:', err);
      setStreamError(err.message || 'Failed to join session');
    }
  }, []);

  const leave = useCallback(async () => {
    try {
      if (callRef.current) {
        await callRef.current.leave();
      }
      if (clientRef.current) {
        await clientRef.current.disconnectUser();
      }
      setLocalAudioTrack(null);
      setLocalVideoTrack(null);
      setRemoteUsers([]);
      setIsConnected(false);
      callRef.current = null;
      clientRef.current = null;
    } catch (err) {
      console.error('Stream leave error:', err);
    }
  }, []);

  const toggleMic = useCallback(async () => {
    if (callRef.current) {
      const call = callRef.current;
      if (call.microphone.state.status === 'enabled') {
        await call.microphone.disable();
      } else {
        await call.microphone.enable();
      }
      setLocalAudioTrack(prev => prev ? { ...prev, enabled: call.microphone.state.status === 'enabled' } : null);
    }
  }, []);

  const toggleCamera = useCallback(async () => {
    if (callRef.current) {
      const call = callRef.current;
      if (call.camera.state.status === 'enabled') {
        await call.camera.disable();
      } else {
        await call.camera.enable();
      }
      setLocalVideoTrack(prev => prev ? { ...prev, enabled: call.camera.state.status === 'enabled' } : null);
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      leave();
    };
  }, [leave]);

  return {
    client: clientRef.current,
    call: callRef.current,
    join,
    leave,
    toggleMic,
    toggleCamera,
    localVideoTrack,
    localAudioTrack,
    remoteUsers,
    isConnected,
    streamError,
    callState,
    // Expose for compatibility with Agora interface
    agoraError: streamError, // Alias for error
  };
}
