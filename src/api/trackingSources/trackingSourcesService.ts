import type { AxiosResponse } from "axios";
import { DELETE, GET, PATCH, POST } from "@/lib/api";
import { config } from "@/lib/config";
import type {
  TrackingSource,
  TrackingSourcesList,
  CreateTrackingSourcePayload,
  UpdateTrackingSourcePayload,
} from "@/types";

// The sources list is global to the installation: no project or instance id.

interface TrackingSourceResponse {
  tracking_source: TrackingSource;
}

export const getTrackingSourcesAPICall = async (): Promise<
  AxiosResponse<TrackingSourcesList>
> => {
  return GET(config.apiPath + `/tracking_sources`);
};

export const createTrackingSourceAPICall = async (
  data: CreateTrackingSourcePayload
): Promise<AxiosResponse<TrackingSourceResponse>> => {
  return POST(config.apiPath + `/tracking_sources`, data);
};

export const updateTrackingSourceAPICall = async (
  id: number,
  data: UpdateTrackingSourcePayload
): Promise<AxiosResponse<TrackingSourceResponse>> => {
  return PATCH(config.apiPath + `/tracking_sources/${id}`, data);
};

export const removeTrackingSourceAPICall = async (
  id: number
): Promise<AxiosResponse<void>> => {
  return DELETE(config.apiPath + `/tracking_sources/${id}`);
};
