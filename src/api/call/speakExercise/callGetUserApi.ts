import { useCallback, useState } from 'react';
import { PrimaryApi } from '~/api/api';
import { ApiResponse } from '../type'
import { callApi } from '../utils';

export type SeeChangeUserType = {
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  company: string;
};

export type getSeeChangeUserTypeResponse = ApiResponse<SeeChangeUserType>;

export const useCallGetUser = () => {

  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<getSeeChangeUserTypeResponse | null>(null);
  
  const callGetUser = useCallback(
    async () =>
      await callApi(async () => {
        const result = await PrimaryApi.get<getSeeChangeUserTypeResponse>(
          `/seechange-api/api/user`,
        );
        
        setData(result);
        return [result?.data ?? null, result?.statusCode ?? null];
      }, setIsLoading),
    [],
  );
  return { callGetUser, isLoading, data }
};