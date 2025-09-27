import {
  ApiErrorResponse,
  ApiResponse,
  ApisauceInstance,
  create,
  TIMEOUT_ERROR,
} from 'apisauce'
import Axios, { AxiosRequestConfig } from 'axios'
import store from '~/redux/store'
import { ApiError } from './api-error'
import { ApiProblem, getApiProblem } from './api-problem'
import { ApiResponse as ServerApiResponse } from './call/type'
import { userAction } from '~/redux/user/userSlice'

const DEFAULT_TIMEOUT = 8000

type ApiConfig = {
  baseUrl?: string
  timeout?: number
} & Omit<AxiosRequestConfig, 'baseURL' | 'timeout' | 'url'>

export type CustomAxiosRequestConfig = {
  disableDefaultErrorHandling?: boolean
  disableKind?: ApiProblem['kind'][]
}

type ApiOptions<T> = {
  config?: AxiosRequestConfig<T> & {
    customConfig?: CustomAxiosRequestConfig
  }
}

export enum ContentType {
  JSON = 'application/json',
  xWwwFormUrlencoded = 'x-www-form-urlencoded',
}

export class Api {
  // private static _default: Api;

  // private static _primary: Api;

  // /**
  //  * Default API singleton
  //  */
  // public static get default() {
  //   if (Api._default == null) Api._default = new Api();
  //   return Api._default;
  // }

  // /**
  //  * Primary API singleton
  //  */
  // public static get primary() {
  //   if (Api._primary == null) Api._primary = new Api();
  //   return Api._primary;
  // }

  /**
   * Set config for both `Api.default` and `Api.primary` instance
   * Note that `baseUrl` will only be applied to Api.primary
   *
   * @param apiConfig.baseUrl Base url of all API calls for the `Api.primary` instance
   * @param apiConfig.timeout Timeout in ms for API calls
   * @param apiConfig         Any other AxiosRequestConfig are accepted
   */
  // public static setConfig(apiConfig?: ApiConfig) {
  //   Api.default.setConfig({ ...apiConfig, baseUrl: undefined });
  //   Api.primary.setConfig(apiConfig);
  // }

  // public static setAuthorizationHeader(authHeader: string | null) {
  //   Api.primary.setAuthorizationHeader(authHeader);
  // }

  public verbose = false

  private apisauce!: ApisauceInstance

  // private config?: ApiConfig
  public config?: ApiConfig

  private authorizationHeader?: string

  private defaultApiErrorHandler?: (
    err: unknown,
    customConfig?: CustomAxiosRequestConfig,
  ) => void

  private unauthorizedHandler?: (
    url: string | undefined,
    config: AxiosRequestConfig,
  ) => Promise<string | null>

  /**
   * Create a new API instance.
   *
   * In most cases, you should not need to construct the API instance yourself.
   * Use the singleton object  `Api.default` or `Api.primary`
   */
  public constructor() {
    // construct the apisauce instance
    this.setConfig()
  }

  // make timeout working on Android:
  // https://github.com/infinitered/apisauce/issues/163#issuecomment-441475858
  private requestTimeout = <T, U = T>(
    promise: Promise<ApiResponse<T, U>>,
    axiosConfig: AxiosRequestConfig,
    args: [string, {}?, AxiosRequestConfig?],
  ): Promise<ApiResponse<T, U>> => {
    const config = { ...axiosConfig, ...(args[2] ?? {}) }

    // ? to handle timeout = 0
    const duration = config.timeout || this.config?.timeout || DEFAULT_TIMEOUT
    let timeout: NodeJS.Timeout | undefined

    const timeoutPromise = new Promise<ApiErrorResponse<U>>((resolve) => {
      timeout = setTimeout(
        () =>
          resolve({
            ok: false,
            problem: TIMEOUT_ERROR,
            originalError: {
              config,
              isAxiosError: false,
              // toJSON: () => ({
              //   message: 'timeout',
              // }),
            },
            data: undefined,
            status: undefined,
            headers: undefined,
            config,
            duration,
          } as ApiErrorResponse<U>),
        duration,
      )
    })

    return Promise.race([timeoutPromise, promise]).then((res) => {
      if (timeout != null) clearTimeout(timeout)

      /* istanbul ignore next */
      if (this.verbose && res.problem === TIMEOUT_ERROR) {
        console.warn({
          name: 'API Timeout',
          important: true,
          preview: `${args[0]} (${duration} ms)`,
          value: [res, args],
        })
      }
      return res
    })
  }

  /**
   * Set HTTP Authorization header field for subsequent request of this instance
   *
   * @param authHeader Usually the Bearer token: include the leading `Bearer` in the parameter. Set to `null` to unset the token
   * @returns The Api instance, for chaining
   */
  // public setAuthorizationHeader(authHeader: string | null): Api {
  //   // if (this === Api._default) {
  //   //   console.warn(
  //   //     'Api.default should not be altered. Ignore setAuthHeader(). ',
  //   //   );
  //   //   return this;
  //   // }

  //   // this.authorizationHeader = authHeader ?? undefined;
  //   return this;
  // }

  /**
   * Set Default Api Error handler
   *
   * @param handler Expect a function taking error and throw error when error is not handle.
   * @returns The Api instance, for chaining
   */
  public setDefaultApiErrorHandler(handler: (err: unknown) => void) {
    this.defaultApiErrorHandler = handler
    return this
  }

  /**
   * Set a custom handler on API response 401 for refreshing the identity
   * The handler should return a new Authorization header value, or null to indicates unavailable of refreshed identity
   * If the handler returns an Authorization header value, failed request will be retried with the refreshed identity
   * When not Authorization header value returned, or the request still returns 401 with the refreshed identity, the original promise will thrown Error
   *
   * @param handler The handler on unauthorized value
   * @returns The Api instance, for chaining
   */
  public setUnauthorizedHandler(
    handler: (
      url: string | undefined,
      config: AxiosRequestConfig,
    ) => Promise<string | null>,
  ): Api {
    this.unauthorizedHandler = handler
    return this
  }

  /**
   * Set config for the Api instance
   * Note that `baseUrl` should not be passed for `Api.default` instance
   *
   * @param apiConfig.baseUrl Base url of all API calls for the Api.primary instance
   * @param apiConfig.timeout Timeout in ms for API calls
   * @param apiConfig         Any other AxiosRequestConfig are accepted
   */
  public setConfig(apiConfig?: ApiConfig) {
    const isDefault = false // this === Api._default;

    if (isDefault && apiConfig?.baseUrl != null) {
      console.warn(
        'Api.default base url should not be altered. Ignore base url in setConfig(). ',
      )
    }

    this.config = { ...this.config, ...apiConfig }

    // @ts-ignore-error
    const api = create({
      ...this.config,
      baseURL: !isDefault ? this.config?.baseUrl : undefined,
      timeout: this.config?.timeout,
      headers: {
        Accept: 'application/json',
        'Access-Control-Allow-Origin': '*',
        ...this.config?.headers,
      },
    })

    const {
      axiosInstance: { defaults },
      get,
      delete: del,
      head,
      post,
      put,
      patch,
      link,
      unlink,
    } = api

    // @ts-ignore-error
    api.get = (...args) => this.requestTimeout(get(...args), defaults, args)
    // @ts-ignore-error
    api.delete = (...args) => this.requestTimeout(del(...args), defaults, args)
    // @ts-ignore-error
    api.head = (...args) => this.requestTimeout(head(...args), defaults, args)
    // @ts-ignore-error
    api.post = (...args) => this.requestTimeout(post(...args), defaults, args)
    // @ts-ignore-error
    api.put = (...args) => this.requestTimeout(put(...args), defaults, args)
    api.patch = (...args) =>
      // @ts-ignore-error
      this.requestTimeout(patch(...args), defaults, args)
    // @ts-ignore-error
    api.link = (...args) => this.requestTimeout(link(...args), defaults, args)
    // @ts-ignore-error
    api.unlink = (...args) =>
      // @ts-ignore-error
      this.requestTimeout(unlink(...args), defaults, args)

    api.axiosInstance.interceptors.request.use(
      this.requestTokenAddAccessTokenInterceptor,
    )

    api.axiosInstance.interceptors.response.use(
      this.responseSuccessInterceptor,
      this.responseErrorInterceptor,
    )

    this.apisauce = api

    return this
  }

  private requestTokenAddAccessTokenInterceptor = async (config: any) => {
    const token = store.getState().user.tokenStudentPlatform
    // console.log('token', token, config.headers.authorization)
    if (false !== config.headers.authorization && token) {
      const bearer = `Bearer ${token}` // const bearer = `Bearer ${store.getState().user?.token?.accessToken}`;
      config.headers.authorization = bearer
    }
    // console.log('config', config)
    return config
  }

  private responseErrorInterceptor = async (error: {
    response: { status: number }
    config: AxiosRequestConfig
  }): Promise<any> => {
    console.log('responseErrorInterceptor', error.response, error.config)
    if (error.response == null) return Promise.reject(error)
    if (error.response.status !== 401) return Promise.reject(error)

    // 401
    if (false !== error.config.headers?.authorization) {
      store.dispatch(userAction.logoutStudentPlatform())
    }
    return Promise.reject(error)

    // // if (false === error.config.headers?.authorization) return Promise.reject(error)
    // if (this.unauthorizedHandler == null) return Promise.reject(error)

    // const originalRequest = error.config

    // // @ts-ignore
    // // reject the request if it is still failing in retry
    // if (originalRequest.isRetry) return Promise.reject(error)

    // let refreshedAuthorizationHeader: string | null
    // try {
    //   refreshedAuthorizationHeader = await this.unauthorizedHandler(
    //     error.config.url,
    //     error.config,
    //   )
    // } catch (err) {
    //   // if no refresh authorization handler, throw error which means end the axios request so the api invoker will get the response
    //   return Promise.reject(error) // throwing the original error
    // }

    // if (refreshedAuthorizationHeader == null) {
    //   return Promise.reject(error)
    // }

    // //@ts-ignore
    // originalRequest.isRetry = true
    // //@ts-ignore
    // originalRequest.headers = {
    //   ...originalRequest.headers,
    //   authorization: refreshedAuthorizationHeader,
    // }

    // return Axios(originalRequest)
  }

  private responseSuccessInterceptor = async (value: any) => value

  private async plainApi<T>(
    apiPromise: Promise<ApiResponse<T>>,
    apiOptions?: ApiOptions<T>,
  ): Promise<T | null> {
    let response: ApiResponse<T> | ApiProblem | null = null

    const handleError = (error: unknown) => {
      if (this.defaultApiErrorHandler) {
        // console.log('handler')
        // console.log('apiOptions', apiOptions)
        this.defaultApiErrorHandler(error, apiOptions?.config?.customConfig)
      } else {
        console.log('throw err')
        throw error
      }
    }

    function isAxiosError(
      err: unknown,
    ): err is { response: { status: number } } {
      return (err as { response?: { status: number } }).response !== undefined
    }

    try {
      try {
        response = await apiPromise
        // console.log('111', response)
      } catch (err) {
        // console.log('222', err)
        // /* istanbul ignore next */
        if (this.verbose) console.warn('Unknown API failure', err)
        throw new ApiError<T>({ kind: 'unknown' }, undefined, err as Error)
      } finally {
        if (response == null || !response.ok) {
          const problem = getApiProblem(response)
          // console.log('333', problem)
          if (problem != null) {
            throw new ApiError<T>(problem, response)
          }
        }
        // // response === null but can't locate problem or status 200
        // if (
        //   (response?.data as ServerApiResponse<any>)?.statusCode &&
        //   Number((response?.data as ServerApiResponse<any>).statusCode) >= 300
        // ) {
        //   const problem = getApiProblem({
        //     problem: 'CLIENT_ERROR',
        //     status: (response?.data as unknown as ServerApiResponse<any>)
        //       .statusCode,
        //   } as any)
        //   if (problem != null) {
        //     throw new ApiError<T>(problem, response)
        //   }
        // }
        // console.log('444', response?.data)
        // response success
        return (response as ApiResponse<T>)?.data ?? null
      }
    } catch (err) {
      // console.log('555', err)
      if (isAxiosError(err)) {
        // console.log('isAxiosError', err.response)
        // Now that we know `err` has a `response` property, we can safely access it
        // if (err.response?.status === 401 || err.response?.status === 403) {
        //   return (err.response as ApiResponse<T>)?.data ?? null
        // }
        return (err.response as ApiResponse<T>)?.data ?? null // return in all situation
      } else if (err instanceof Error) {
        // console.log(`err instanceof Error`, err)
        // Fallback: if `err` is a general Error object, handle it separately
        handleError(err)
      } else {
        // console.error('Unexpected error type:', err)
        // Handle case where `err` is not an instance of `Error` nor an AxiosError
        handleError(err)
      }
    }
    return null

    // // @ts-ignore
    // return response
  }

  private transformConfig<T = any>(
    opts?: ApiOptions<T>,
  ): AxiosRequestConfig<T> | undefined {
    if (this.authorizationHeader == null || this.authorizationHeader === '')
      return opts?.config

    return {
      ...opts?.config,
      //@ts-ignore
      headers: {
        ...opts?.config?.headers,
        authorization: this.authorizationHeader,
      },
    }
  }

  /**
   * Fire a GET request to an endpoint
   *
   * @param endpoint    The API endpoint. If the path is not a full URL, `apiConfig.baseUrl` will be prepended
   * @param opts.param  Query parameters of the API
   * @param opts.config Config for the API request. See AxiosRequestConfig for detail
   * @param T           Type of the API response
   * @returns           Promise of the API request. Resolve as `T`, or `null` if the response is empty, or exception thrown
   */
  public get<T = any>(
    endpoint: string,
    opts?: ApiOptions<T> & {
      param?: {}
    },
  ) {
    return this.plainApi<T>(
      // @ts-ignore-error
      this.apisauce.get(endpoint, opts?.param, this.transformConfig(opts)),
      opts,
    )
  }

  /**
   * Fire a DELETE request to an endpoint
   *
   * @param endpoint    The API endpoint. If the path is not a full URL, `apiConfig.baseUrl` will be prepended
   * @param opts.param  Query parameters of the API
   * @param opts.config Config for the API request. See AxiosRequestConfig for detail
   * @param T           Type of the API response
   * @returns           Promise of the API request. Resolve as `T`, or `null` if the response is empty, or exception thrown
   */
  public delete<T = any>(
    endpoint: string,
    opts?: ApiOptions<T> & {
      param?: {}
    },
  ) {
    return this.plainApi<T>(
      // @ts-ignore-error
      this.apisauce.delete(endpoint, opts?.param, this.transformConfig(opts)),
      opts,
    )
  }

  /**
   * Fire a HEAD request to an endpoint
   *
   * @param endpoint    The API endpoint. If the path is not a full URL, `apiConfig.baseUrl` will be prepended
   * @param opts.param  Query parameters of the API
   * @param opts.
   * config Config for the API request. See AxiosRequestConfig for detail
   * @param T           Type of the API response
   * @returns           Promise of the API request. Resolve as `T`, or `null` if the response is empty, or exception thrown
   */
  public head<T = any>(
    endpoint: string,
    opts?: ApiOptions<T> & {
      param?: {}
    },
  ) {
    return this.plainApi<T>(
      // @ts-ignore-error
      this.apisauce.head(endpoint, opts?.param, this.transformConfig(opts)),
      opts,
    )
  }

  /**
   * Fire a LINK request to an endpoint
   *
   * @param endpoint    The API endpoint. If the path is not a full URL, `apiConfig.baseUrl` will be prepended
   * @param opts.param  Query parameters of the API
   * @param opts.config Config for the API request. See AxiosRequestConfig for detail
   * @param T           Type of the API response
   * @returns           Promise of the API request. Resolve as `T`, or `null` if the response is empty, or exception thrown
   */
  public link<T = any>(
    endpoint: string,
    opts?: ApiOptions<T> & {
      param?: {}
    },
  ) {
    return this.plainApi<T>(
      // @ts-ignore-error
      this.apisauce.link(endpoint, opts?.param, this.transformConfig(opts)),
      opts,
    )
  }

  /**
   * Fire a UNLINK request to an endpoint
   *
   * @param endpoint    The API endpoint. If the path is not a full URL, `apiConfig.baseUrl` will be prepended
   * @param opts.param  Query parameters of the API
   * @param opts.config Config for the API request. See AxiosRequestConfig for detail
   * @param T           Type of the API response
   * @returns           Promise of the API request. Resolve as `T`, or `null` if the response is empty, or exception thrown
   */
  public unlink<T = any>(
    endpoint: string,
    opts?: ApiOptions<T> & {
      param?: {}
    },
  ) {
    return this.plainApi<T>(
      // @ts-ignore-error
      this.apisauce.unlink(endpoint, opts?.param, this.transformConfig(opts)),
      opts,
    )
  }

  /**
   * Fire a POST request to an endpoint
   *
   * @param endpoint    The API endpoint. If the path is not a full URL, `apiConfig.baseUrl` will be prepended
   * @param opts.body   Request body of the API
   * @param opts.config Config for the API request. See AxiosRequestConfig for detail
   * @param T           Type of the API response
   * @returns           Promise of the API request. Resolve as `T`, or `null` if the response is empty, or exception thrown
   * https://stackoverflow.com/questions/61432086/multipart-form-data-is-not-working-with-apisauce
   */
  public post<T = any>(
    endpoint: string,
    opts?: ApiOptions<T> &
      (
        | {
            type?: 'application/json'
            body?: any
          }
        | { type: 'application/x-www-form-urlencoded'; body: string }
        | { type: 'multipart/form-data'; body: FormData }
      ),
  ) {
    return this.plainApi<T>(
      this.apisauce.post(
        endpoint,
        opts?.body,
        // @ts-ignore-error
        this.transformConfig({
          ...opts,
          config: {
            ...opts?.config,
            //@ts-ignore
            headers: {
              ...opts?.config?.headers,
              'content-type':
                opts?.type ??
                //@ts-ignore
                opts?.config?.headers?.['content-type'] ??
                'application/json',
            },
          },
        }),
      ),
      opts,
    )
  }

  /**
   * Fire a PUT request to an endpoint
   *
   * @param endpoint    The API endpoint. If the path is not a full URL, `apiConfig.baseUrl` will be prepended
   * @param opts.body   Request body of the API
   * @param opts.config Config for the API request. See AxiosRequestConfig for detail
   * @param T           Type of the API response
   * @returns           Promise of the API request. Resolve as `T`, or `null` if the response is empty, or exception thrown
   */
  public put<T = any>(
    endpoint: string,
    opts?: ApiOptions<T> & {
      body?: any
    },
  ) {
    return this.plainApi<T>(
      // @ts-ignore-error
      this.apisauce.put(endpoint, opts?.body, this.transformConfig(opts)),
      opts,
    )
  }

  /**
   * Fire a PATCH request to an endpoint
   *
   * @param endpoint    The API endpoint. If the path is not a full URL, `apiConfig.baseUrl` will be prepended
   * @param opts.body   Request body of the API
   * @param opts.config Config for the API request. See AxiosRequestConfig for detail
   * @param T           Type of the API response
   * @returns           Promise of the API request. Resolve as `T`, or `null` if the response is empty, or exception thrown
   */
  public patch<T = any>(
    endpoint: string,
    opts?: ApiOptions<T> & {
      body?: any
    },
  ) {
    return this.plainApi<T>(
      // @ts-ignore-error
      this.apisauce.patch(endpoint, opts?.body, this.transformConfig(opts)),
      opts,
    )
  }
}

export const aiTutorApi = new Api()
