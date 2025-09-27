import {
  AllPronunciationAssessment,
  AllTextToSpeech,
  TextToSpeech,
} from '~/api/serverTypes';
import { ApiResponse } from '../type';
import { cognitiveSearchPath } from './seechangeService';
import { useCallback, useState } from 'react';
import { callApi } from '../utils';
import { PrimaryApi } from '~/api/api';
import { toastError } from '~/utils/toast';

const path = cognitiveSearchPath;

export type getAllTextToSpeechRequest = {
  id: string;
};

export type getAllTextToSpeechResponse = ApiResponse<AllTextToSpeech>;

export const useCallAllGetTextToSpeech = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<TextToSpeech[]>([]);

  const callGetAllTextToSpeech = useCallback(
    async ({ id }: getAllTextToSpeechRequest) =>
      await callApi(async () => {
        const result = await PrimaryApi.get<getAllTextToSpeechResponse>(
          `${path}/text-to-speech/${id}`,
        );
        setData(result?.data?.urls ?? []);
        return result?.data.urls;
      }, setIsLoading),
    [],
  );

  return { callGetAllTextToSpeech, isLoading, data };
};

export type createSpeechToTextRequest = {
  formData: FormData;
};

export type createSpeechToTextResponse = ApiResponse<{ id: string }>;

export const useCallCreateSpeechToText = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<string>();

  const callCreateSpeechToText = useCallback(
    async (request: createSpeechToTextRequest) =>
      await callApi(
        async () => {
          const result = await PrimaryApi.post<createSpeechToTextResponse>(
            `${path}/speech-to-text`,
            {
              body: request.formData,
              config: {
                headers: {
                  'content-type':
                    'multipart/form-data; boundary="----WebKitFormBoundarymx2fSWqWSd0OxQqq"',
                },
              },
            },
          );
          setData(result?.data?.id);
          return result?.data?.id;
        },
        setIsLoading,
        (err) => {
          if (err.kind !== 'rejected' || err?.response?.data?.error == null)
            return;
          toastError(err.response.data.error);
          return true;
        },
      ),
    [],
  );

  return { callCreateSpeechToText, isLoading, data };
};

export type getAllPronunciationAssessmentRequest = {
  id: string;
  data: string[];
};

export type getAllPronunciationAssessmentResponse = ApiResponse<
  AllPronunciationAssessment[]
>;

export const useCallAllPronunciationAssessment = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<AllPronunciationAssessment[]>([]);

  const callAllGetAllPronunciationAssessment = useCallback(
    async ({ id, data }: getAllPronunciationAssessmentRequest) =>
      await callApi(
        async () => {
          const result =
            await PrimaryApi.post<getAllPronunciationAssessmentResponse>(
              `${path}/pronunciation-assessment/${id}`,
              {
                body: {
                  data,
                },
              },
            );
          setData(result?.data ?? []);
          return result?.data;
        },
        setIsLoading,
        (err) => {
          if (err.kind !== 'not-found') return;
          return true;
        },
      ),
    [],
  );
  return { callAllGetAllPronunciationAssessment, isLoading, data };
};
