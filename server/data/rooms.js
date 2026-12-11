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

export const ROOM_IDS = ROOMS.map((room) => room.id)

// Shared with the Change Stream broadcaster and the client (decision C1).
export const CHAT_EVENT = 'chat-message'
export const channelFor = (roomId) => `room-${roomId}`
