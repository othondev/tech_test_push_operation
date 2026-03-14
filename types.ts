export type EmployeeId = number;

export interface Employee {
  id: EmployeeId;
  first_name: string;
  last_name: string | null;
}

export interface ClockEntry {
  employee_id: EmployeeId;
  clock_in_datetime: string;
  clock_out_datetime: string;
}

export interface ApertureLabsData {
  employees: Employee[];
  clocks: ClockEntry[];
}

export type TimePeriodKey = 'period1' | 'period2' | 'period3' | 'period4';

export interface LabourByTimePeriod {
  period1: number;
  period2: number;
  period3: number;
  period4: number;
}

export interface LabourEntry {
  date: string;
  total: number;
  labour_by_time_period: LabourByTimePeriod;
}

export interface EmployeeLabour {
  employee_id: EmployeeId;
  first_name: string;
  last_name: string | null;
  labour: LabourEntry[];
}

export type LabourHours = EmployeeLabour[];

