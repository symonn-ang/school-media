import api from "./api";
import type {
    SchoolEventResponse,
    SchoolEventInput,
} from "../types/event";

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

    addEvent: async (event: SchoolEventInput) => {
        return api.post("/SchoolEvents/AddEvent", event);
    },

    editEvent: async (id: number, event: SchoolEventInput) => {
        return api.put(`/SchoolEvents/EditEvent/${id}`, event);
    },

    deleteEvent: async (id: number) => {
        return api.delete(`/SchoolEvents/DeleteEvent/${id}`);
    },
};

export default eventService;
