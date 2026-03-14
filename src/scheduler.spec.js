import { describe, it, expect } from "bun:test";
import scheduler from "./scheduler";

describe("scheduler", () => {
  it("returns an array of labour records per employee with the expected shape", () => {
    const clocks = [
      {
        employee_id: 1,
        clock_in_datetime: "2020-01-01 06:00:00",
        clock_out_datetime: "2020-01-01 10:00:00",
      },
    ];

    const result = scheduler(clocks);

    expect(Array.isArray(result)).toBe(true);
    const employee = result[0];

    expect(employee).toHaveProperty("employee_id", 1);
    expect(employee).toHaveProperty("first_name");
    expect(employee).toHaveProperty("last_name");
    expect(employee).toHaveProperty("labour");
    expect(Array.isArray(employee.labour)).toBe(true);
    expect(employee.labour[0]).toHaveProperty("date", "2020-01-01");
    expect(employee.labour[0]).toHaveProperty("total", 4);
    expect(employee.labour[0]).toHaveProperty("labour_by_time_period");
    expect(employee.labour[0].labour_by_time_period).toEqual(
      expect.objectContaining({
        period1: 4,
        period2: 0,
        period3: 0,
        period4: 0,
      }),
    );
  });

  it("assigns hours to all four time periods when a shift spans morning through late night", () => {
    const clocks = [
      {
        employee_id: 1,
        clock_in_datetime: "2020-01-01 10:00:00",
        clock_out_datetime: "2020-01-01 23:30:00",
      },
    ];

    const [employee] = scheduler(clocks);
    const [labourEntry] = employee.labour;

    expect(labourEntry.date).toBe("2020-01-01");
    expect(labourEntry.total).toBe(13.5);

    expect(labourEntry.labour_by_time_period.period1).toBe(2);
    expect(labourEntry.labour_by_time_period.period2).toBe(6);
    expect(labourEntry.labour_by_time_period.period3).toBe(5);
    expect(labourEntry.labour_by_time_period.period4).toBe(0.5);
  });

  it("assigns hours only to the morning period when the shift falls entirely within it", () => {
    const clocks = [
      {
        employee_id: 1,
        clock_in_datetime: "2020-01-01 06:00:00",
        clock_out_datetime: "2020-01-01 10:00:00",
      },
    ];

    const [employee] = scheduler(clocks);
    const [labourEntry] = employee.labour;

    expect(labourEntry.date).toBe("2020-01-01");
    expect(labourEntry.total).toBe(4);
    expect(labourEntry.labour_by_time_period).toEqual({
      period1: 4,
      period2: 0,
      period3: 0,
      period4: 0,
    });
  });

  it("splits hours between morning and afternoon when a shift crosses noon", () => {
    const clocks = [
      {
        employee_id: 1,
        clock_in_datetime: "2020-01-01 11:00:00",
        clock_out_datetime: "2020-01-01 13:00:00",
      },
    ];

    const [employee] = scheduler(clocks);
    const [labourEntry] = employee.labour;

    expect(labourEntry.date).toBe("2020-01-01");
    expect(labourEntry.total).toBe(2);
    expect(labourEntry.labour_by_time_period).toEqual({
      period1: 1,
      period2: 1,
      period3: 0,
      period4: 0,
    });
  });

  it("splits an overnight shift across two calendar days and assigns hours to late night and morning", () => {
    const clocks = [
      {
        employee_id: 1,
        clock_in_datetime: "2020-01-01 23:00:00",
        clock_out_datetime: "2020-01-02 03:00:00",
      },
    ];

    const [employee] = scheduler(clocks);

    const firstDay = employee.labour.find(
      (entry) => entry.date === "2020-01-01",
    );
    const secondDay = employee.labour.find(
      (entry) => entry.date === "2020-01-02",
    );

    expect(firstDay).toBeDefined();
    expect(secondDay).toBeDefined();

    expect(firstDay.total).toBe(1);
    expect(firstDay.labour_by_time_period).toEqual({
      period1: 0,
      period2: 0,
      period3: 0,
      period4: 1,
    });

    expect(secondDay.total).toBe(3);
    expect(secondDay.labour_by_time_period).toEqual({
      period1: 0,
      period2: 0,
      period3: 0,
      period4: 3,
    });
  });
});

