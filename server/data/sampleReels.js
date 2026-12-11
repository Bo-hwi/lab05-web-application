// SAMPLE DATA ONLY. Telemetry values are invented for the UI demo and are
// not real match data. The video is MDN's CC0 sample clip (the W3C Sintel trailer
// started answering 403, see the Homework 3 audit).
const sampleVideo = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'

export const sampleReels = [
  { title: 'Sample clip 1: opening rotation', player: 'Himass', stage: 'qualifier', fps: 60, verticalRecoilDeg: 14.2, syncOffsetMs: 0, capturedAt: '2026-08-19T10:00:00Z' },
  { title: 'Sample clip 2: handcam spray control', player: 'TanVuu', stage: 'qualifier', fps: 59.6, verticalRecoilDeg: 13.8, syncOffsetMs: 4, capturedAt: '2026-08-20T11:30:00Z' },
  { title: 'Sample clip 3: mid-game fight', player: 'Himass', stage: 'group', fps: 57.2, verticalRecoilDeg: 15.1, syncOffsetMs: 12, capturedAt: '2026-08-27T09:15:00Z' },
  { title: 'Sample clip 4: compound hold', player: 'TanVuu', stage: 'group', fps: 60, verticalRecoilDeg: 12.9, syncOffsetMs: 2, capturedAt: '2026-08-28T13:45:00Z' },
  { title: 'Sample clip 5: final circle', player: 'Himass', stage: 'final', fps: 53.8, verticalRecoilDeg: 16.4, syncOffsetMs: 38, capturedAt: '2026-09-06T12:00:00Z' },
  { title: 'Sample clip 6: closing engagement', player: 'TanVuu', stage: 'final', fps: 59.4, verticalRecoilDeg: 14.0, syncOffsetMs: 6, capturedAt: '2026-09-07T14:20:00Z' },
].map((reel) => ({ ...reel, videoUrl: sampleVideo, capturedAt: new Date(reel.capturedAt) }))
