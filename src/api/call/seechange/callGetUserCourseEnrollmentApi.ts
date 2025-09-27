import { useCallback, useState } from 'react';
import { PrimaryApi } from '~/api/api';
import { ApiResponse } from '../type'
import { callApi } from '../utils';

export type getUserCourseEnrollmentTypeResponse = ApiResponse<any>;

export const useCallGetUserCourseEnrollment = () => {

  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<any | null>(null);
  const [statusCode, setStatusCode] = useState<number | null>();
  
  const callGetUserCourseEnrollment = useCallback(
    async (courseId: string) =>
      await callApi(async () => {
        const result = await PrimaryApi.get<getUserCourseEnrollmentTypeResponse>(
          `/seechange-api/api/enrollment?courseId=${courseId}`,
        );
        
        setData(result?.data ?? null);
        return result?.data;
      }, setIsLoading),
    [],
  );
  return { callGetUserCourseEnrollment, statusCode, isLoading, data }
};