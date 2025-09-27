import { Course } from '../serverTypes';

export class CourseModel implements Course {
  id: number;
  name: string;
  slug: string;
  subtitle?: string | null;
  product_id: number;
  description?: string | null;
  intro_video_youtube?: string | null;
  contact_information?: string | null;
  keywords?: string | null;
  duration?: string | null;
  banner_image_url: string;
  course_card_image_url: string;
  intro_video_wistia_identifier?: string | null;
  administrator_user_ids: number[];
  user_id: number | null;
  reviews_enabled: boolean;
  instructor_id: number;
  chapter_ids: number[];
  course_card_text?: string | null;

  constructor(model: Course) {
    this.id = model.id;
    this.name = model.name;
    this.slug = model.slug;
    this.subtitle = model.subtitle;
    this.product_id = model.product_id;
    this.description = model.description;
    this.intro_video_wistia_identifier = model.intro_video_wistia_identifier;
    this.intro_video_youtube = model.intro_video_youtube;
    this.contact_information = model.contact_information;
    this.keywords = model.keywords;
    this.duration = model.duration;
    this.banner_image_url = model.banner_image_url;
    this.course_card_image_url = model.course_card_image_url;
    this.administrator_user_ids = model.administrator_user_ids;
    this.user_id = model.user_id;
    this.reviews_enabled = model.reviews_enabled;
    this.instructor_id = model.instructor_id;
    this.chapter_ids = model.chapter_ids;
    this.course_card_text = model.course_card_text;
  }
}
