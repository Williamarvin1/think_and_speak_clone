import { useCallback, useState } from 'react';
import { CourseModel } from '~/api/model/courseModel';
import { ListRequest, ListResponse } from '../type';
import { Course } from '~/api/serverTypes';
import { callApi, toListRequest } from '../utils';
import { chapterList, courseList } from '~/constant/courseList';
import { ChapterModel } from '~/api/model/chapterModel';
import { CourseDetail } from '~/constant/course';

export type getCourseListRequest = {} & ListRequest;
export type getCourseListResponse = ListResponse<Course>;

export const useCallGetCourseList = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<CourseModel[]>([]);
  const [total, setTotal] = useState<number>(10);

  const callGetCourseList = useCallback(
    async (request: getCourseListRequest) =>
      await callApi(async () => {
        // const result = await PrimaryApi.get<getCourseListResponse>(
        //   `path`,
        //   {
        //     param: {
        //       ...toListRequest(request),
        //     },
        //   },
        // );
        const result = courseList;
        const modelledResult: CourseModel[] =
          result?.items?.map?.((course) => new CourseModel(course)) ?? [];
        setData(modelledResult);
        return modelledResult;
      }, setIsLoading),
    [],
  );
  return { callGetCourseList, isLoading, data, total };
};

export type getCourseDetailRequest = {} & ListRequest;
export type getCourseDetailResponse = ListResponse<Course>;

export const useCallGetCourseDetail = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<Course>();
  const [total, setTotal] = useState<number>(10);

  const callGetCourseDetail = useCallback(
    async (request: getCourseDetailRequest) =>
      await callApi(async () => {
        // const result = await PrimaryApi.get<getCourseDetailResponse>(
        //   `path`,
        //   {
        //     param: {
        //       ...toListRequest(request),
        //     },
        //   },
        // );
        const result: Course = CourseDetail;
        setData(result);
        return result;
      }, setIsLoading),
    [],
  );
  return { callGetCourseDetail, isLoading, data, total };
};

export type getChapterListRequest = {} & ListRequest;
export type getChapterListResponse = ListResponse<Course>;

export const useCallGetChapterList = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<ChapterModel[]>([]);
  const [total, setTotal] = useState<number>(10);

  const callGetChapterList = useCallback(
    async (request: getChapterListRequest) =>
      await callApi(async () => {
        // const result = await PrimaryApi.get<getChapterListResponse>(
        //   `path`,
        //   {
        //     param: {
        //       ...toListRequest(request),
        //     },
        //   },
        // );
        const result = chapterList;
        const modelledResult: ChapterModel[] =
          result?.items?.map?.((course) => new ChapterModel(course)) ?? [];
        setData(modelledResult);
        return modelledResult;
      }, setIsLoading),
    [],
  );
  return { callGetChapterList, isLoading, data, total };
};
