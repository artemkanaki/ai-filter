type NonEmptyArray<T> = [T, ...T[]];

export interface IDepartmentFilter {
  $eq?: string;                 // exact match
  $in?: NonEmptyArray<string>;  // any of
}

export interface IRoleFilter {
  $eq?: string;
  $in?: NonEmptyArray<string>;
}

export interface ISeniorityFilter {
  $eq?: string;
  $in?: NonEmptyArray<string>;
}

export interface IHireYearFilter {
  $eq?: number;
  $gte?: number;
  $lte?: number;
}

export interface ISalaryFilter {
  $eq?: number;
  $gte?: number;
  $lte?: number;
}

export interface ISkillsFilter {
  $all?: NonEmptyArray<string>; // must include all
  $in?: NonEmptyArray<string>;  // includes any
}

export interface IFieldFilter {
  $eq?: string | number;
  $in?: NonEmptyArray<string>;
  $all?: NonEmptyArray<string>;
  $gte?: number;
  $lte?: number;
}

export interface IPersonnelFilter {
  department?: IDepartmentFilter;
  role?: IRoleFilter;
  seniority?: ISeniorityFilter;
  hireYear?: IHireYearFilter;
  salary?: ISalaryFilter;
  skills?: ISkillsFilter;
}

export interface IPerson {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  title: string;
  department: string;
  role: string;
  seniority: string;
  hireYear: number;
  salary: number;
  skills: string[];
}

export interface ISearchResponse {
  filter: any;
  results: IPerson[];
  totalResultsCount: number;
}
