export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = 'traveler' | 'local' | 'admin';
export type Gender = 'male' | 'female' | 'other' | 'prefer_not_to_say';
export type RequestStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';
export type OfferStatus = 'pending' | 'accepted' | 'declined' | 'cancelled';
export type MatchStatus = 'active' | 'completed' | 'cancelled';
export type EventStatus = 'draft' | 'published' | 'cancelled' | 'completed';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          display_name: string | null;
          avatar_url: string | null;
          role: UserRole;
          bio: string | null;
          location: string | null;
          languages: string[];
          interests: string[];
          age: number | null;
          gender: Gender | null;
          is_verified: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          display_name?: string | null;
          avatar_url?: string | null;
          role?: UserRole;
          bio?: string | null;
          location?: string | null;
          languages?: string[];
          interests?: string[];
          age?: number | null;
          gender?: Gender | null;
          is_verified?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          display_name?: string | null;
          avatar_url?: string | null;
          role?: UserRole;
          bio?: string | null;
          location?: string | null;
          languages?: string[];
          interests?: string[];
          age?: number | null;
          gender?: Gender | null;
          is_verified?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      local_events: {
        Row: {
          id: string;
          host_id: string;
          title: string;
          description: string | null;
          event_date: string;
          start_time: string;
          location: string;
          venue_name: string | null;
          max_participants: number;
          current_participants: number;
          budget_min: number | null;
          budget_max: number | null;
          languages: string[];
          tags: string[];
          image_url: string | null;
          status: EventStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          host_id: string;
          title: string;
          description?: string | null;
          event_date: string;
          start_time: string;
          location: string;
          venue_name?: string | null;
          max_participants?: number;
          current_participants?: number;
          budget_min?: number | null;
          budget_max?: number | null;
          languages?: string[];
          tags?: string[];
          image_url?: string | null;
          status?: EventStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          host_id?: string;
          title?: string;
          description?: string | null;
          event_date?: string;
          start_time?: string;
          location?: string;
          venue_name?: string | null;
          max_participants?: number;
          current_participants?: number;
          budget_min?: number | null;
          budget_max?: number | null;
          languages?: string[];
          tags?: string[];
          image_url?: string | null;
          status?: EventStatus;
          created_at?: string;
          updated_at?: string;
        };
      };
      traveler_requests: {
        Row: {
          id: string;
          traveler_id: string;
          title: string;
          description: string | null;
          preferred_date: string | null;
          preferred_time: string | null;
          location: string;
          budget_min: number | null;
          budget_max: number | null;
          group_size: number;
          languages: string[];
          tags: string[];
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          traveler_id: string;
          title: string;
          description?: string | null;
          preferred_date?: string | null;
          preferred_time?: string | null;
          location: string;
          budget_min?: number | null;
          budget_max?: number | null;
          group_size?: number;
          languages?: string[];
          tags?: string[];
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          traveler_id?: string;
          title?: string;
          description?: string | null;
          preferred_date?: string | null;
          preferred_time?: string | null;
          location?: string;
          budget_min?: number | null;
          budget_max?: number | null;
          group_size?: number;
          languages?: string[];
          tags?: string[];
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      event_join_requests: {
        Row: {
          id: string;
          event_id: string;
          traveler_id: string;
          message: string | null;
          status: RequestStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          event_id: string;
          traveler_id: string;
          message?: string | null;
          status?: RequestStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          event_id?: string;
          traveler_id?: string;
          message?: string | null;
          status?: RequestStatus;
          created_at?: string;
          updated_at?: string;
        };
      };
      traveler_offers: {
        Row: {
          id: string;
          request_id: string;
          local_id: string;
          message: string | null;
          proposed_date: string | null;
          proposed_time: string | null;
          proposed_venue: string | null;
          status: OfferStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          request_id: string;
          local_id: string;
          message?: string | null;
          proposed_date?: string | null;
          proposed_time?: string | null;
          proposed_venue?: string | null;
          status?: OfferStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          request_id?: string;
          local_id?: string;
          message?: string | null;
          proposed_date?: string | null;
          proposed_time?: string | null;
          proposed_venue?: string | null;
          status?: OfferStatus;
          created_at?: string;
          updated_at?: string;
        };
      };
      matches: {
        Row: {
          id: string;
          event_id: string | null;
          request_id: string | null;
          traveler_id: string;
          local_id: string;
          chat_room_id: string;
          status: MatchStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          event_id?: string | null;
          request_id?: string | null;
          traveler_id: string;
          local_id: string;
          chat_room_id: string;
          status?: MatchStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          event_id?: string | null;
          request_id?: string | null;
          traveler_id?: string;
          local_id?: string;
          chat_room_id?: string;
          status?: MatchStatus;
          created_at?: string;
          updated_at?: string;
        };
      };
      chat_rooms: {
        Row: {
          id: string;
          match_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          match_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          match_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      messages: {
        Row: {
          id: string;
          chat_room_id: string;
          sender_id: string;
          content: string;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          chat_room_id: string;
          sender_id: string;
          content: string;
          is_read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          chat_room_id?: string;
          sender_id?: string;
          content?: string;
          is_read?: boolean;
          created_at?: string;
        };
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string;
          message: string;
          data: Json | null;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          title: string;
          message: string;
          data?: Json | null;
          is_read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: string;
          title?: string;
          message?: string;
          data?: Json | null;
          is_read?: boolean;
          created_at?: string;
        };
      };
      reviews: {
        Row: {
          id: string;
          reviewer_id: string;
          reviewee_id: string;
          match_id: string;
          rating: number;
          comment: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          reviewer_id: string;
          reviewee_id: string;
          match_id: string;
          rating: number;
          comment?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          reviewer_id?: string;
          reviewee_id?: string;
          match_id?: string;
          rating?: number;
          comment?: string | null;
          created_at?: string;
        };
      };
      reports: {
        Row: {
          id: string;
          reporter_id: string;
          reported_id: string;
          reason: string;
          description: string | null;
          status: string;
          created_at: string;
          resolved_at: string | null;
        };
        Insert: {
          id?: string;
          reporter_id: string;
          reported_id: string;
          reason: string;
          description?: string | null;
          status?: string;
          created_at?: string;
          resolved_at?: string | null;
        };
        Update: {
          id?: string;
          reporter_id?: string;
          reported_id?: string;
          reason?: string;
          description?: string | null;
          status?: string;
          created_at?: string;
          resolved_at?: string | null;
        };
      };
      blocks: {
        Row: {
          id: string;
          blocker_id: string;
          blocked_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          blocker_id: string;
          blocked_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          blocker_id?: string;
          blocked_id?: string;
          created_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      user_role: UserRole;
      gender: Gender;
      request_status: RequestStatus;
      offer_status: OfferStatus;
      match_status: MatchStatus;
      event_status: EventStatus;
    };
  };
}

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type LocalEvent = Database['public']['Tables']['local_events']['Row'];
export type TravelerRequest = Database['public']['Tables']['traveler_requests']['Row'];
export type EventJoinRequest = Database['public']['Tables']['event_join_requests']['Row'];
export type TravelerOffer = Database['public']['Tables']['traveler_offers']['Row'];
export type Match = Database['public']['Tables']['matches']['Row'];
export type ChatRoom = Database['public']['Tables']['chat_rooms']['Row'];
export type Message = Database['public']['Tables']['messages']['Row'];
export type Notification = Database['public']['Tables']['notifications']['Row'];
export type Review = Database['public']['Tables']['reviews']['Row'];
export type Report = Database['public']['Tables']['reports']['Row'];
export type Block = Database['public']['Tables']['blocks']['Row'];
