/**
 * What a "direction map" needs to be drawn: the points of one or more walks (or of a set of described points), the distance of
 * every leg, and optionally the final facing and the straight line between the two points the question asks about.
 * Plain data (no functions), so a question carrying one can be saved and restored with the rest of a quiz.
 * Coordinates: x grows to the east, y to the north.
 */
export interface MapPath {
  /** shown in the key when there are several paths (e.g. the person's name) */
  name?: string
  /** the points in the order they are visited (a walk's first point is where it starts) */
  pts: [number, number][]
  /** a label for every point (A, B, C …) */
  labels: string[]
  /** the length of the leg from pts[i] to pts[i + 1], as text ("7 m") */
  legs: string[]
}

export interface DirectionMapSpec {
  /** 'walk': a person's route (arrows, start and end marked); 'points': separate points joined by the given distances */
  kind: 'walk' | 'points'
  paths: MapPath[]
  /** the heading in degrees (0 = north, 90 = east) the first walker faces at the end; drawn as an arrow */
  facing?: number
  /** the straight line the question asks about (distance / direction between two points) */
  link?: { from: [number, number]; to: [number, number]; label?: string }
}

const LABELS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'

/** the labels A, B, C … for `count` points, continuing after `skip` letters */
export const mapLabels = (count: number, skip = 0): string[] => Array.from({ length: count }, (_, i) => LABELS[(i + skip) % LABELS.length])
