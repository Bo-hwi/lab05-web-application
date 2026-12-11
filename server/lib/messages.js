// Public shape of a chat message (decision C6). senderUid stays on the server.
export function toPublicMessage(doc) {
  return {
    _id: String(doc._id),
    roomId: doc.roomId,
    text: doc.text,
    senderName: doc.senderName,
    role: doc.role,
    createdAt: new Date(doc.createdAt).toISOString(),
  }
}
