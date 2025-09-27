import classNames from 'classnames';
import Link from 'next/link';
import React, { CSSProperties, FC } from 'react';
import styles from './PageTitle.module.scss';

interface PageTitleProps {
  title: string;
  containerStyle?: CSSProperties;
  containerClassName?: string;
  breadcrumb?: {
    link?: string;
    title: string;
  }[];
  breadcrumbSeparatorText?: React.ReactNode;
}

const PageTitle: FC<PageTitleProps> = ({
  title,
  containerStyle,
  containerClassName,
  breadcrumb,
  breadcrumbSeparatorText = ' > ',
}) => {
  return (
    <div
      className={classNames(styles.container, containerClassName)}
      style={containerStyle}
    >
      {breadcrumb && (
        <p className={styles.breadcrumb}>
          {breadcrumb?.map((item, index) => {
            const renderItems = () => {
              if (item.link) {
                return (
                  <Link href={item.link} legacyBehavior>
                    <a className={styles.link}>{item.title}</a>
                  </Link>
                );
              }
              return <span>{item.title}</span>;
            };
            return (
              <React.Fragment key={index}>
                {renderItems()}
                {index + 1 < breadcrumb.length && (
                  <span>{breadcrumbSeparatorText}</span>
                )}
              </React.Fragment>
            );
          })}
        </p>
      )}
      <span className={styles.title}>{title}</span>
    </div>
  );
};

export default PageTitle;
