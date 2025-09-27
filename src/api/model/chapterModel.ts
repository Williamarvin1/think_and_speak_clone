import { Chapter } from '../serverTypes';

export class ChapterModel implements Chapter {
  id: number;
  name: string;
  position: number;
  content_ids: number[];
  description: string | null;
  duration_in_seconds: number;

  constructor(model: Chapter) {
    this.id = model.id;
    this.name = model.name;
    this.position = model.position;
    this.content_ids = model.content_ids;
    this.description = model.description;
    this.duration_in_seconds = model.duration_in_seconds;
  }
}
