import { initializeAcquisitionCapture } from '../../analytics/acquisition'
import { initializeInteractiveMinis } from './interactiveMini'

// Preserve the same first-touch context used by the app when visitors sign up.
// The existing capture is local-only until the normal signup flow persists it.
initializeAcquisitionCapture()
initializeInteractiveMinis()
