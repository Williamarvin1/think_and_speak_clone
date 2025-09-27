export interface TourState {
  [k: string]: any
  isTouringAppNav: boolean
  isTouringAppPage: boolean
  isAutoTouring: boolean
  tourProgress: {
    [k: string]: boolean
  }
}
