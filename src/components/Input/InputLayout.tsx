import { CSSProperties, FC } from 'react';
import inputStyles from './Input.module.scss';
import classNames from 'classnames';

/** Component Levels
 * Core Controlled Component
 * React Hook Form Component
 * Form Component include label, description, errors
 */

/**
 * Add vertical | horizontal mode
 * Force vertical when container smaller than 768
 * Add asterisk to label when required
 * <Root vertical | horizontal>
 *   <Container>
 *     <label asterisk/>
 *     <Input />
 *   </Container>
 *   <Container>
 *     <label padding />
 *     <ContentContainer>
 *      <Input Description />
 *      <Error />
 *     </ContentContainer>
 *   </Container>
 * </Root>
 */

export interface InputLayoutProps {
  /** it will become vertical when the component is small, set vertical will force vertical label in large screen */
  vertical?: boolean;
  noVerticalOnMobile?: boolean;
  label?: React.ReactNode;
  asterisk?: boolean;
  description?: React.ReactNode;
  error?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  labelClassName?: string;
  labelStyle?: CSSProperties;
  layoutStyle?: CSSProperties;
  isSwitch?: boolean;
}

export const InputLayout: FC<InputLayoutProps> = ({
  vertical,
  noVerticalOnMobile,
  label,
  asterisk,
  description,
  error,
  children,
  className,
  labelClassName,
  labelStyle,
  layoutStyle,
  isSwitch,
}) => {
  return (
    <div className={classNames(inputStyles.root, className)}>
      <div
        className={classNames(
          inputStyles.layout,
          vertical && inputStyles.vertical,
          noVerticalOnMobile && inputStyles.noVerticalOnMobile,
        )}
        style={layoutStyle}
      >
        {!!label && (
          <label
            className={
              classNames(labelClassName) +
              (isSwitch ? inputStyles.switchLabel : inputStyles.inputLabel)
            }
            style={labelStyle}
          >
            {label}
            {asterisk && <span className={inputStyles.asterisk}>*</span>}
          </label>
        )}
        <div className={inputStyles.inputContainer}>{children}</div>
      </div>
      <div
        className={classNames(
          inputStyles.layout,
          vertical && inputStyles.vertical,
          noVerticalOnMobile && inputStyles.noVerticalOnMobile,
        )}
        style={layoutStyle}
      >
        {/** this is for padding purpose */}
        <div
          className={classNames(
            inputStyles.inputLabel,
            inputStyles.paddingLabel,
            labelClassName,
          )}
        />
        {(description || error) && (
          <div>
            {description && (
              <span className={inputStyles.inputDescription}>
                {description}
              </span>
            )}
            {error && <span className={inputStyles.inputError}>{error}</span>}
          </div>
        )}
      </div>
    </div>
  );
};
