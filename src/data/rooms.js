// Mirrors server/data/rooms.js (decision C1: one channel and event name on both ends).
export const ROOMS = [
  {
    id: 'appeal-hub',
    name: 'Community Appeal Hub',
    topic: '#JusticeForHimassTanVuu evidence verification',
  },
  {
    id: 'hen-ho-nhung-khong-yeu',
    name: 'Hen Ho Nhung Khong Yeu',
    topic: 'Khiem & Huong Giang tactical room',
  },
]

export const CHAT_EVENT = 'chat-message'
export const channelFor = (roomId) => `room-${roomId}`
