import React, { forwardRef } from 'react';
import { useTranslation } from 'next-i18next';
import { FC } from 'react';
import styles from './SearchBar.module.scss';
import SearchOutlined from '@ant-design/icons/SearchOutlined';

interface SearchBarProps {
  placeholder?: string;
  handleSearch: Function;
}

const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(
  ({ placeholder, handleSearch }, ref) => {
    return (
      <div className={styles.container}>
        <button
          className={styles.button}
          onClick={() => {
            handleSearch();
          }}
        >
          <SearchOutlined />
        </button>
        <input
          className={styles.input}
          ref={ref}
          placeholder={placeholder}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleSearch();
            }
          }}
        />
      </div>
    );
  },
);

export default SearchBar;
