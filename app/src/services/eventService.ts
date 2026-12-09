import api from "./api";
import type { SchoolEventResponse } from "../types/event";

const eventService = {
    getAllEvents: async (): Promise<SchoolEventResponse[]> => {
        const response = await api.get<SchoolEventResponse[]>(
            "/SchoolEvents/GetAllEvents"
        );

        return response.data;
    },

    getEvent: async (id: number): Promise<SchoolEventResponse> => {
        const response = await api.get<SchoolEventResponse>(
            `/SchoolEvents/GetEvent/${id}`
        );

        return response.data;
    },
};

export default eventService;