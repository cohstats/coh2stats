import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import routes from "../../../routes";
import { ConfigProvider, Select, Space, Radio } from "antd";
import DatePicker from "../../../components/date-picker";
import {
  convertDateToDayTimestamp,
  convertDateToMonthTimestamp,
  convertDateToStartOfMonth,
  getStartOfTheWeek,
} from "../../../utils/helpers";
import { RaceName, validRaceNames, validStatsTypes } from "../../../coh/types";
import { getAllPatchDates } from "../../../coh/patches";
import enGB from "antd/es/locale/en_GB";

import { isBefore, isAfter } from "date-fns";
import { Helper } from "../../../components/helper";
import CustomStatsRangeDataProvider from "./custom-stats-range-data-provider";
import CustomStatsGeneralDataProvider from "./custom-stats-general-data-provider";
import Link from "next/link";

const { RangePicker } = DatePicker;

type DatePickerType = "time" | "date" | "week" | "month" | "range" | undefined;

const CustomStatsContent: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const statsSourceQuery = searchParams?.get("statsSource");
  const frequency = searchParams?.get("range") || "month";
  const timestamp =
    searchParams?.get("timeStamp") || `${convertDateToMonthTimestamp(new Date())}`;
  const type = searchParams?.get("type") || "4v4";
  const race: RaceName = (searchParams?.get("race") as RaceName) || "wermacht";

  const fromTimeStamp = searchParams?.get("fromTimeStamp") || "";
  const toTimeStamp = searchParams?.get("toTimeStamp") || "";

  const patchDates = getAllPatchDates();

  const [datePickerType, setDatePickerType] = useState(frequency as DatePickerType);
  const [statsSource, setStatsSource] = useState(statsSourceQuery ? statsSourceQuery : "all");
  const [dateValue, setDateValue] = useState(
    timestamp
      ? new Date(parseInt(timestamp) * 1000)
      : new Date(convertDateToMonthTimestamp(new Date()) * 1000),
  );

  const [rangeDate, setRangeDate] = useState(
    fromTimeStamp && toTimeStamp
      ? {
          fromDate: new Date(parseInt(fromTimeStamp) * 1000),
          toDate: new Date(parseInt(toTimeStamp) * 1000),
        }
      : {
          fromDate: new Date(),
          toDate: new Date(),
        },
  );

  const disabledDate = (current: Date) => {
    // we started logging Monday 8.3.2021
    const canBeOld = isBefore(current, new Date(2021, 2, 8));
    const canBeNew = isAfter(current, new Date());

    return canBeOld || canBeNew;
  };

  const PickerWithType = ({ type, onChange }: { type: DatePickerType; onChange: any }) => {
    // @ts-ignore
    const pickerType = type === "daily" ? "date" : type;

    if (pickerType === "range") {
      return <>ERROR</>;
    }
    return (
      // locale enGB for Monday as start of the week
      <ConfigProvider locale={enGB}>
        <DatePicker
          picker={pickerType}
          onChange={onChange}
          allowClear={false}
          defaultValue={dateValue}
          disabledDate={disabledDate}
          size={"large"}
          cellRender={(current: string | number | Date) => {
            const currentDate = current instanceof Date ? current : new Date(current);
            const style = {
              border: "",
              borderRadius: "",
            };
            for (const date of patchDates) {
              if (
                date.getDate() === currentDate.getDate() &&
                date.getMonth() === currentDate.getMonth() &&
                date.getFullYear() === currentDate.getFullYear()
              ) {
                style.border = "1px solid #1890ff";
                style.borderRadius = "50%";
              }
            }
            // For month picker, show month name; for other pickers, show date
            const displayValue =
              pickerType === "month"
                ? currentDate.toLocaleString("default", { month: "short" })
                : currentDate.getDate();
            return (
              <div className="ant-picker-cell-inner" style={style}>
                {displayValue}
              </div>
            );
          }}
        />
      </ConfigProvider>
    );
  };

  const onRangePickerChange = (value: any) => {
    const from = (value && value[0]) || new Date();
    const to = (value && value[1]) || new Date();

    const fromDate = new Date(from);
    const toDate = new Date(to);

    setRangeDate({
      fromDate: fromDate,
      toDate: toDate,
    });

    changeStatsRoute({
      datePickerTypeToLoad: datePickerType,
      statsSourceToLoad: statsSource,
      fromTimeStampToLoad: convertDateToDayTimestamp(fromDate).toString(),
      toTimeStampToLoad: convertDateToDayTimestamp(toDate).toString(),
    });
  };

  const CustomRangePicker = ({ from, to }: { from: Date; to: Date }) => {
    return (
      <ConfigProvider locale={enGB}>
        <RangePicker
          allowClear={false}
          defaultValue={[from, to]}
          disabledDate={disabledDate}
          onChange={onRangePickerChange}
          size={"large"}
          cellRender={(current: string | number | Date) => {
            const currentDate = current instanceof Date ? current : new Date(current);
            const style = {
              border: "",
              borderRadius: "",
            };
            for (const date of patchDates) {
              if (
                date.getDate() === currentDate.getDate() &&
                date.getMonth() === currentDate.getMonth() &&
                date.getFullYear() === currentDate.getFullYear()
              ) {
                style.border = "1px solid #1890ff";
                style.borderRadius = "50%";
              }
            }
            return (
              <div className="ant-picker-cell-inner" style={style}>
                {currentDate.getDate()}
              </div>
            );
          }}
        />
      </ConfigProvider>
    );
  };

  const changeStatsRoute = (params: Record<string, any>) => {
    const {
      datePickerTypeToLoad,
      statsSourceToLoad,
      typeToLoad,
      raceToLoad,
      timeStampToLoad,
      fromTimeStampToLoad,
      toTimeStampToLoad,
    } = params;

    let searchValue;

    const typeOfStats = datePickerTypeToLoad || datePickerType;

    if (typeOfStats !== "range") {
      searchValue = `?${new URLSearchParams({
        range: datePickerTypeToLoad || (datePickerType as string),
        statsSource: statsSourceToLoad || statsSource,
        type: typeToLoad || type,
        race: raceToLoad || race,
        timeStamp: timeStampToLoad || timestamp,
      })}`;
    } else {
      searchValue = `?${new URLSearchParams({
        range: datePickerTypeToLoad || (datePickerType as string),
        statsSource: statsSourceToLoad || statsSource,
        type: typeToLoad || type,
        race: raceToLoad || race,
        fromTimeStamp: fromTimeStampToLoad || fromTimeStamp,
        toTimeStamp: toTimeStampToLoad || toTimeStamp,
      })}`;
    }

    router.push(`${routes.statsBase()}${searchValue}`);
  };

  // I am not really sure about this workflow with useEffect and state for handling this
  // form. I feel like it's not optimal, something is wrong and there is definitely
  // better solution.
  React.useEffect(() => {
    let typeToLoad = "4v4";
    let raceToLoad = "wermacht";

    if (validStatsTypes.includes(type)) {
      typeToLoad = type;
    }

    if (validRaceNames.includes(race)) {
      raceToLoad = race;
    }

    if (datePickerType !== "range") {
      changeStatsRoute({
        datePickerTypeToLoad: datePickerType,
        statsSourceToLoad: statsSource,
        typeToLoad,
        raceToLoad,
        timeStampToLoad: convertDateToDayTimestamp(dateValue).toString(),
      });
    } else {
      changeStatsRoute({
        datePickerTypeToLoad: datePickerType,
        statsSourceToLoad: statsSource,
        fromTimeStampToLoad: convertDateToDayTimestamp(rangeDate.fromDate).toString(),
        toTimeStampToLoad: convertDateToDayTimestamp(rangeDate.toDate).toString(),
      });
    }
    // We don't really want to track other things used here. Only the listed deps should invoke change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [datePickerType, dateValue, statsSource]);

  const onDatePickerTypeSelect = (value: DatePickerType) => {
    if (value === "week") {
      setDateValue(getStartOfTheWeek(dateValue));
    } else if (value === "month") {
      setDateValue(convertDateToStartOfMonth(dateValue));
    }

    setDatePickerType(value);
  };

  const onDateSelect = (value: string) => {
    let actualDate: string | Date = value;

    if (datePickerType === "week") {
      actualDate = getStartOfTheWeek(value);
    } else if (datePickerType === "month") {
      actualDate = convertDateToStartOfMonth(value);
    }

    setDateValue(new Date(actualDate));
  };

  const onStatsSourceChange = (e: any) => {
    const {
      target: { value },
    } = e;
    if (value) {
      setStatsSource(value);
    } else {
      setStatsSource("all");
    }
  };

  return (
    <div style={{ minHeight: "1500px" }}>
      <div>
        <Space
          style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 10 }}
          wrap
        >
          <Select
            value={datePickerType}
            onChange={onDatePickerTypeSelect}
            style={{ width: 150 }}
            size="large"
            data-testid="stats-frequency-select"
            options={[
              { value: "daily", label: "Daily" },
              { value: "week", label: "Week" },
              { value: "month", label: "Month" },
              { value: "range", label: "Custom Range" },
            ].map((option) => ({
              ...option,
              "data-testid": "stats-frequency-option",
              "data-value": option.value,
            }))}
          />
          {datePickerType !== "range" ? (
            <PickerWithType type={datePickerType} onChange={onDateSelect} />
          ) : (
            <CustomRangePicker from={rangeDate.fromDate} to={rangeDate.toDate} />
          )}
          Ranking:
          <Radio.Group onChange={onStatsSourceChange} value={statsSource}>
            <Radio value={"all"}>All </Radio>
            <Radio value={"top200"}>
              Top 200{" "}
              <Helper
                text={
                  <>
                    Includes only matches where all players have at least rank 200 for that
                    particular mode. For example 1v1, 2v2, 3v3, 4v4. See{" "}
                    <Link href={"/about#top200"} target="_blank" prefetch={false}>
                      about page
                    </Link>{" "}
                    to fully understand which matches are included in this statistics.
                  </>
                }
              />{" "}
            </Radio>
          </Radio.Group>
        </Space>
      </div>
      <div data-testid="stats-content">
        {datePickerType === "range" ? (
          <CustomStatsRangeDataProvider urlChanger={changeStatsRoute} />
        ) : (
          <CustomStatsGeneralDataProvider urlChanger={changeStatsRoute} />
        )}
      </div>
    </div>
  );
};

const CustomStats: React.FC = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CustomStatsContent />
    </Suspense>
  );
};

export default CustomStats;
