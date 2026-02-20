import { useState, useEffect, useRef, useCallback } from 'react';
import AgoraRTC from 'agora-rtc-sdk-ng';

// Suppress Agora console logs in dev (optional)
AgoraRTC.setLogLevel(4);

export function useAgora() {
  const clientRef = useRef(null);
  const [localVideoTrack, setLocalVideoTrack] = useState(null);
  const [localAudioTrack, setLocalAudioTrack] = useState(null);
  const [remoteUsers, setRemoteUsers] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [agoraError, setAgoraError] = useState('');

  // Create client once
  useEffect(() => {
    clientRef.current = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });
    const client = clientRef.current;

    client.on('user-published', async (user, mediaType) => {
      await client.subscribe(user, mediaType);
      if (mediaType === 'video') {
        setRemoteUsers((prev) => {
          const exists = prev.find((u) => u.uid === user.uid);
          return exists ? prev.map((u) => (u.uid === user.uid ? user : u)) : [...prev, user];
        });
      }
      if (mediaType === 'audio') {
        user.audioTrack?.play();
      }
    });

    client.on('user-unpublished', (user, mediaType) => {
      if (mediaType === 'audio') {
        user.audioTrack?.stop();
      }
      if (mediaType === 'video') {
        setRemoteUsers((prev) => prev.filter((u) => u.uid !== user.uid));
      }
    });

    client.on('user-left', (user) => {
      setRemoteUsers((prev) => prev.filter((u) => u.uid !== user.uid));
    });

    return () => {
      client.removeAllListeners();
    };
  }, []);

  const join = useCallback(async ({ appId, channelName, token, uid }) => {
    setAgoraError('');
    try {
      const client = clientRef.current;
      await client.join(appId, channelName, token, uid);

      const [audioTrack, videoTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();
      setLocalAudioTrack(audioTrack);
      setLocalVideoTrack(videoTrack);
      await client.publish([audioTrack, videoTrack]);
      setIsConnected(true);
    } catch (err) {
      console.error('Agora join error:', err);
      setAgoraError(err.message || 'Failed to join session');
    }
  }, []);

  const leave = useCallback(async () => {
    try {
      localAudioTrack?.close();
      localVideoTrack?.close();
      setLocalAudioTrack(null);
      setLocalVideoTrack(null);
      setRemoteUsers([]);
      await clientRef.current?.leave();
      setIsConnected(false);
    } catch (err) {
      console.error('Agora leave error:', err);
    }
  }, [localAudioTrack, localVideoTrack]);

  const toggleMic = useCallback(() => {
    if (localAudioTrack) {
      localAudioTrack.setEnabled(!localAudioTrack.enabled);
    }
  }, [localAudioTrack]);

  const toggleCamera = useCallback(() => {
    if (localVideoTrack) {
      localVideoTrack.setEnabled(!localVideoTrack.enabled);
    }
  }, [localVideoTrack]);

  return {
    client: clientRef.current,
    join,
    leave,
    toggleMic,
    toggleCamera,
    localVideoTrack,
    localAudioTrack,
    remoteUsers,
    isConnected,
    agoraError,
  };
}
