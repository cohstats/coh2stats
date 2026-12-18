"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Image, Table, TableColumnsType, Col, Row, Typography } from "antd";
import {
  ExpandedMatch,
  formatMatchTime,
  formatMatchtypeID,
  getMatchDuration,
  getMatchPlayersByFaction,
  isMobileMediaQuery,
  raceIds,
} from "@/utils/table-functions";
import { convertSteamNameToID } from "@/coh/helpers";
import { getGeneralIconImport } from "@/coh/generalIconImports";
import Link from "next/link";
import NextImage from "next/image";
import routes from "../../../routes";
import { getMapIconPath, getMapDisplayName } from "@/coh/maps";
import { getOptimizedImageUrl } from "@/utils/image-url";
import { AlertBox } from "@/components/alert-box";
import { useMediaQuery } from "react-responsive";
import firebaseAnalytics from "../../../analytics";
import { determineMatchWinner } from "@/utils/helpers";

type ColumnsType<T> = TableColumnsType<T>;

const { Title } = Typography;

/**
 * Relative time ("x minutes ago") differs between the cached server render and the browser.
 * Keep the server text during hydration (no warning), then re-render once so it shows the
 * browser's current relative time instead of the cached age.
 */
const MatchTime: React.FC<{ completiontime: number }> = ({ completiontime }) => {
  // null until mounted. Hydration keeps the server text in the DOM even though React already
  // holds the client text, so the span is re-keyed after mount to replace the DOM node.
  const [clientText, setClientText] = useState<string | null>(null);

  useEffect(() => {
    setClientText(formatMatchTime(completiontime));
  }, [completiontime]);

  return (
    <span key={clientText === null ? "server" : "client"} suppressHydrationWarning>
      {clientText ?? formatMatchTime(completiontime)}
    </span>
  );
};

interface RecentMatchesProps {
  initialMatchRecords: Array<Record<string, any>>;
  totalMatches: string;
}

const RecentMatches: React.FC<RecentMatchesProps> = ({ initialMatchRecords, totalMatches }) => {
  const [matchRecords] = useState<Array<Record<string, any>>>(initialMatchRecords);
  const [error] = useState<null | string>(null);

  const isMobile = useMediaQuery({ query: isMobileMediaQuery });

  useEffect(() => {
    firebaseAnalytics.mostRecentGamesPageDisplayed();
  }, []);

  const renderExpandedMatch = useCallback((record: any) => {
    return <ExpandedMatch record={record} />;
  }, []);

  const columns: ColumnsType<any> = [
    {
      title: "Played",
      dataIndex: "id",
      key: "id",
      align: "center" as const,
      render: (_text: any, record: any) => {
        return <MatchTime completiontime={record.completiontime} />;
      },
    },
    {
      title: "Result",
      dataIndex: "matchhistoryreportresults",
      key: "result",
      align: "center" as const,
      responsive: ["xl"],
      render: (data: any, record: any) => {
        return <>{determineMatchWinner(record).toUpperCase()}</>;
      },
    },
    {
      title: "Axis Players",
      key: "axis_players",
      dataIndex: "matchhistoryreportresults",
      render: (data: any, record: any) => {
        const axisPlayers = getMatchPlayersByFaction(data, "axis");
        return (
          <div>
            {axisPlayers.map((playerInfo: Record<string, any>) => {
              const raceName = raceIds[playerInfo.race_id];
              return (
                <div
                  key={playerInfo.profile_id}
                  style={{ display: "flex", alignItems: "center", gap: "6px" }}
                >
                  {raceName && (
                    <NextImage
                      src={getGeneralIconImport(raceName, "small")}
                      height={20}
                      width={20}
                      alt={playerInfo.race_id}
                    />
                  )}{" "}
                  <Link
                    href={routes.playerCardWithId(
                      convertSteamNameToID(playerInfo.profile["name"]),
                    )}
                    rel="nofollow noindex"
                    prefetch={false}
                  >
                    {playerInfo.profile["alias"]}
                  </Link>
                </div>
              );
            })}
          </div>
        );
      },
    },
    {
      title: "Allies Players",
      key: "allies_players",
      dataIndex: "matchhistoryreportresults",
      render: (data: any, record: any) => {
        const alliesPlayers = getMatchPlayersByFaction(data, "allies");
        return (
          <div>
            {alliesPlayers.map((playerInfo: Record<string, any>) => {
              const raceName = raceIds[playerInfo.race_id];
              return (
                <div
                  key={playerInfo.profile_id}
                  style={{ display: "flex", alignItems: "center", gap: "6px" }}
                >
                  {raceName && (
                    <NextImage
                      src={getGeneralIconImport(raceName, "small")}
                      height={20}
                      width={20}
                      alt={playerInfo.race_id}
                    />
                  )}{" "}
                  <Link
                    href={routes.playerCardWithId(
                      convertSteamNameToID(playerInfo.profile["name"]),
                    )}
                    rel="nofollow noindex"
                    prefetch={false}
                  >
                    {playerInfo.profile["alias"]}
                  </Link>
                </div>
              );
            })}
          </div>
        );
      },
    },
    {
      title: "Map",
      dataIndex: "mapname",
      key: "mapname",
      align: "left" as const,
      responsive: ["lg"],
      render: (text: any, record: any) => {
        return (
          <>
            <Image
              src={getOptimizedImageUrl(getMapIconPath(record.mapname, "x64"), 64)}
              height={40}
              width={40}
              style={{ borderRadius: 4 }}
              alt={record.mapname}
              preview={false}
              fallback="data:image/png;base64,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"
            />{" "}
            {getMapDisplayName(record.mapname)}
          </>
        );
      },
    },
    {
      title: "Mode",
      dataIndex: "matchtype_id",
      key: "matchtype_id",
      align: "center" as const,
      responsive: ["xl"],
      render: (_text: any, record: any) => {
        return (
          <>
            <div style={{ textAlign: "center" }}>
              <div>{formatMatchtypeID(record.matchtype_id)}</div>
              <sub> {record.description.toLowerCase()} </sub>
            </div>
          </>
        );
      },
    },
    {
      title: "Match duration",
      dataIndex: "matchduration",
      key: "matchduration",
      align: "center" as const,
      responsive: ["xl"],
      render: (_text: any, record: any) => {
        return <p>{getMatchDuration(record.startgametime, record.completiontime)}</p>;
      },
    },
    Table.EXPAND_COLUMN,
  ];

  const Content = (() => {
    if (error) {
      return (
        <div style={{ paddingTop: 40, overflow: "auto" }}>
          <AlertBox type={"error"} message={error} />
        </div>
      );
    } else {
      return (
        <Table
          style={{ paddingTop: 5, overflow: "auto" }}
          // @ts-ignore
          //onChange={handleTableChange}
          pagination={false}
          columns={columns}
          dataSource={matchRecords}
          rowKey={(record) => record.id}
          size="middle"
          expandable={{
            expandedRowRender: renderExpandedMatch,
            rowExpandable: (_) => !isMobile,
            expandRowByClick: true,
          }}
          summary={() => (
            <Table.Summary fixed>
              <Table.Summary.Row>
                <Table.Summary.Cell index={0} colSpan={columns.length}>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "row",
                      flexWrap: "nowrap",
                      justifyContent: "space-between",
                      width: "100%",
                    }}
                  >
                    <div>Displaying {matchRecords.length} most recent games</div>
                  </div>
                </Table.Summary.Cell>
              </Table.Summary.Row>
            </Table.Summary>
          )}
        />
      );
    }
  })();

  return (
    <Row justify="center" style={{ paddingTop: "10px", minHeight: "1500px" }}>
      <Col xs={23} md={22} xxl={16} data-testid="recent-matches-table">
        <div style={{ textAlign: "center" }}>
          <Title>Most recent games</Title>
          <Title level={5}>Currently {totalMatches} games are stored in our database</Title>
        </div>
        {Content}
      </Col>
    </Row>
  );
};

export default RecentMatches;
