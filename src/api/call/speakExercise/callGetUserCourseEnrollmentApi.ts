import { useCallback, useState } from 'react';
import { PrimaryApi } from '~/api/api';
import { ApiResponse } from '../type'
import { callApi } from '../utils';

export type getUserCourseEnrollmentTypeResponse = ApiResponse<any>;

export const useCallGetUserCourseEnrollment = () => {

  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<getUserCourseEnrollmentTypeResponse | null>(null);

  const callGetUserCourseEnrollment = useCallback(
    async (courseId: string) =>
      await callApi(async () => {
        const result = await PrimaryApi.get<getUserCourseEnrollmentTypeResponse>(
          `/seechange-api/api/enrollment?courseId=${courseId}`,
        );

        setData(result);
        return [result?.data ?? null, result?.statusCode ?? null];
      }, setIsLoading),
    [],
  );
  return { callGetUserCourseEnrollment, isLoading, data }
};