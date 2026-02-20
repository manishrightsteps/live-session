import api from './api';

/** Auth */
export const getMe = () => api.get('/auth/me');

/** Sessions */
export const getMySessions = (params) =>
  api.get('/sessions/tutor/me', { params });

export const getUpcomingSessions = () =>
  api.get('/sessions/tutor/upcoming');

export const getSessionWithLink = (sessionId) =>
  api.get(`/sessions/tutor/${sessionId}/live`);

export const getJoinToken = (sessionId) =>
  api.get(`/sessions/tutor/${sessionId}/live/token`);

export const getRoomStatus = (sessionId) =>
  api.get(`/sessions/tutor/${sessionId}/live/status`);

export const startRoom = (sessionId) =>
  api.post(`/sessions/tutor/${sessionId}/live/start`);

export const endRoom = (sessionId) =>
  api.post(`/sessions/tutor/${sessionId}/live/end`);
