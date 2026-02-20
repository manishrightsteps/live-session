import { useAgora } from './useAgora';
import { useStream } from './useStream';

export function useVideoProvider(provider) {
  const agora = useAgora();
  const stream = useStream();

  // Return the appropriate hook based on provider
  // Default to Agora if provider is not specified
  const isStream = provider === 'STREAM';

  const join = async (params) => {
    if (isStream) {
      // Stream expects: apiKey, token, channelName, uid
      return stream.join({
        apiKey: params.apiKey || params.appId, // Backend sends apiKey for Stream
        token: params.token,
        channelName: params.channelName,
        uid: params.uid,
      });
    } else {
      // Agora expects: appId, channelName, token, uid
      return agora.join({
        appId: params.appId,
        channelName: params.channelName,
        token: params.token,
        uid: params.uid,
      });
    }
  };

  const leave = async () => {
    if (isStream) {
      return stream.leave();
    } else {
      return agora.leave();
    }
  };

  const toggleMic = () => {
    if (isStream) {
      return stream.toggleMic();
    } else {
      return agora.toggleMic();
    }
  };

  const toggleCamera = () => {
    if (isStream) {
      return stream.toggleCamera();
    } else {
      return agora.toggleCamera();
    }
  };

  return {
    provider: isStream ? 'STREAM' : 'AGORA',
    join,
    leave,
    toggleMic,
    toggleCamera,
    localVideoTrack: isStream ? stream.localVideoTrack : agora.localVideoTrack,
    localAudioTrack: isStream ? stream.localAudioTrack : agora.localAudioTrack,
    remoteUsers: isStream ? stream.remoteUsers : agora.remoteUsers,
    isConnected: isStream ? stream.isConnected : agora.isConnected,
    error: isStream ? stream.streamError : agora.agoraError,
    // Stream-specific
    call: stream.call,
    callState: stream.callState,
    // Agora-specific
    client: agora.client,
  };
}
