import { Column, OrderByCollection } from '@material-table/core';
import { NextRouter, useRouter } from 'next/router';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Order } from '~/api/call/type';
import { DEFAULT_PAGE_SIZE } from '~/components/Table/AppTable';
import SearchBar from '~/components/Table/SearchBar';
import { toNumber } from '~/utils/numberUtils';
import { getQueryParamFromRouter } from '~/utils/utils';

export const useKeyword = (
  placeholder: string = '',
  keywordKey: string = 'keyword',
  pageKey: string = 'page',
  customSearchComponent?: (
    searchRef: React.RefObject<HTMLInputElement | undefined>,
    updateKeyword: () => void,
  ) => React.ReactNode,
) => {
  const searchRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const updateKeyword = useCallback(() => {
    const keyword = searchRef?.current?.value || '';
    router.push(
      {
        query: {
          ...router.query,
          [pageKey]: 1,
          [keywordKey]: keyword,
        },
      },
      undefined,
      { shallow: true },
    );
  }, [keywordKey, pageKey, router]);

  const renderSearchBar = useMemo(() => {
    return (
      customSearchComponent?.(searchRef, updateKeyword) ?? (
        <SearchBar
          ref={searchRef}
          handleSearch={updateKeyword}
          placeholder={placeholder}
        />
      )
    );
  }, [customSearchComponent, placeholder, updateKeyword]);

  useEffect(() => {
    if (searchRef?.current) {
      searchRef.current.value =
        getQueryParamFromRouter(router, keywordKey)?.toString() || '';
    }
  }, [keywordKey, router.query]);

  const keyword = useMemo(() => {
    return getQueryParamFromRouter(router, keywordKey) || '';
  }, [keywordKey, router]);

  return { keyword, renderSearchBar };
};

export const useStateKeyword = (
  placeholder: string = '',
  setPage: React.Dispatch<React.SetStateAction<number>>,
  customSearchComponent?: (
    searchRef: React.RefObject<HTMLInputElement | undefined>,
    updateKeyword: () => void,
  ) => React.ReactNode,
) => {
  const searchRef = useRef<HTMLInputElement>(null);
  const [keyword, setKeyword] = useState('');

  const updateKeyword = useCallback(() => {
    setPage(1);
    setKeyword(searchRef?.current?.value || '');
  }, [setPage]);

  const renderSearchBar = useMemo(() => {
    return (
      customSearchComponent?.(searchRef, updateKeyword) ?? (
        <SearchBar
          ref={searchRef}
          handleSearch={updateKeyword}
          placeholder={placeholder}
        />
      )
    );
  }, [customSearchComponent, placeholder, updateKeyword]);

  return { keyword, renderSearchBar };
};

export const usePage = (
  totalCount: number | undefined,
  pageKey: string = 'page',
  pageSizeKey: string = 'pageSize',
) => {
  // table page starting from 0 by definition of material-table
  // page is display page, starting from 1
  const router = useRouter();
  const onPageChange = useCallback(
    (tablePage: number, pageSize: number) => {
      router.push(
        {
          query: {
            ...router.query,
            [pageKey]: tablePage + 1,
            [pageSizeKey]: pageSize || DEFAULT_PAGE_SIZE,
          },
        },
        undefined,
        { shallow: true },
      );
    },
    [pageKey, pageSizeKey, router],
  );

  const { page, pageSize } = useMemo(() => {
    const pageFromQuery = Math.max(
      1,
      toNumber(getQueryParamFromRouter(router, pageKey)),
    );
    const size =
      toNumber(getQueryParamFromRouter(router, pageSizeKey)) ||
      DEFAULT_PAGE_SIZE;
    let currentPage = pageFromQuery;
    // allow it to be out of bounds when totalCount is not init
    if (typeof totalCount === 'number') {
      let totalPage = Math.max(1, Math.ceil(totalCount / size));
      if (pageFromQuery > totalPage) {
        currentPage = totalPage;
      }
    }
    return {
      page: currentPage,
      pageSize: size,
    };
  }, [pageKey, pageSizeKey, router, totalCount]);

  const tablePage = useMemo(() => {
    return page - 1;
  }, [page]);

  return { onPageChange, tablePage, page, pageSize };
};

export const useStatePage = () => {
  // table page starting from 0 by definition of material-table
  // page is display page, starting from 1
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const onPageChange = useCallback((tablePage: number, size: number) => {
    setPage(tablePage + 1);
    setPageSize(size);
  }, []);

  const tablePage = useMemo(() => {
    return page - 1;
  }, [page]);

  return { onPageChange, tablePage, page, pageSize, setPage, setPageSize };
};

export const useSorting = (
  columns: Column<any>[],
  tableRef: React.RefObject<any>,
  sortByKey: string = 'sortBy',
  orderByKey: string = 'orderBy',
  pageKey: string = 'page',
) => {
  const router = useRouter();

  const onOrderCollectionChange = useCallback(
    (collection: OrderByCollection[]) => {
      // assume there are 0 or 1 order criteria
      // only interested in first order collection
      const order = collection[0];
      const sortBy = columns[order?.orderBy]?.field?.toString() ?? '';
      const orderBy = order?.orderDirection ?? '';
      router.push(
        {
          query: {
            ...router.query,
            [pageKey]: 1,
            [sortByKey]: sortBy,
            [orderByKey]: orderBy,
          },
        },
        undefined,
        { shallow: true },
      );
    },
    [columns, orderByKey, pageKey, router, sortByKey],
  );

  const { sortBy, orderBy } = useMemo(() => {
    let sort: string | undefined = getQueryParamFromRouter(router, sortByKey);
    let order: string | undefined = getQueryParamFromRouter(router, orderByKey);
    if (!sort || !order || ![Order.asc, Order.desc].includes(order as Order)) {
      sort = undefined;
      order = undefined;
    }
    return {
      sortBy: sort,
      orderBy: order as Order.asc | Order.desc | undefined,
    };
  }, [orderByKey, router, sortByKey]);

  useEffect(() => {
    // synchronize back to table arrow if it is access by through route
    if (tableRef?.current) {
      tableRef.current.dataManager.orderByCollection = columns.map(
        (column, idx) => {
          if (column.field === sortBy) {
            return { orderBy: idx, sortOrder: 1, orderDirection: orderBy };
          } else {
            return { orderBy: idx, sortOrder: undefined, orderDirection: '' };
          }
        },
      );
    }
  }, [sortBy, orderBy]);

  return { sortBy, orderBy, onOrderCollectionChange };
};

export const useStateSorting = (
  columns: Column<any>[],
  setPage: React.Dispatch<React.SetStateAction<number>>,
) => {
  const [sortBy, setSortBy] = useState<string>();
  const [orderBy, setOrderBy] = useState<Order.asc | Order.desc>();

  const onOrderCollectionChange = useCallback(
    (collection: OrderByCollection[]) => {
      // assume there are 0 or 1 order criteria
      // only interested in first order collection
      const order = collection[0];
      setSortBy(columns[order?.orderBy]?.field?.toString() ?? undefined);
      setOrderBy(
        (order?.orderDirection as Order.asc | Order.desc) ?? undefined,
      );
      setPage(1);
    },
    [columns, setPage],
  );

  return { sortBy, orderBy, setSortBy, setOrderBy, onOrderCollectionChange };
};
