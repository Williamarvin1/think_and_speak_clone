export const CURRENT_SITE_COOKIE_TIME = 360 * 24 * 60 * 60 * 1000;
export const CHART_DIV_HEIGHT_OFFSET = 50;
export const CHART_DIV_HEIGHT_MIN = 350;

export const TOOLTIPS_IN_DIV_POSITION = (
  point: any,
  params: any,
  dom: any,
  rect: any,
  size: any,
) => {
  var x = 0;
  var y = 0;

  var pointX = point[0];
  var pointY = point[1];

  var boxWidth = size.contentSize[0];
  var boxHeight = size.contentSize[1];

  if (boxWidth > pointX) {
    x = 5;
  } else {
    x = pointX - boxWidth;
  }

  if (boxHeight > pointY) {
    y = 5;
  } else {
    y = pointY - boxHeight;
  }

  return [x, y];
};

export const formRequiredMessage = 'common:formValidation.required';
export const formNumberRequiredMessage = 'common:formValidation.numberRequired';
export const formAtLeastOneMessage = 'common:formValidation.atLeastOne';
export const formDuplicatedMessage = 'common:formValidation.duplicated';

export type TableColumn = {
  columnName: string;
  columnType: 'text' | 'date';
};
