-- Nomikai Match Database Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enum types
CREATE TYPE user_role AS ENUM ('traveler', 'local', 'admin');
CREATE TYPE gender AS ENUM ('male', 'female', 'other', 'prefer_not_to_say');
CREATE TYPE request_status AS ENUM ('pending', 'approved', 'rejected', 'cancelled');
CREATE TYPE offer_status AS ENUM ('pending', 'accepted', 'declined', 'cancelled');
CREATE TYPE match_status AS ENUM ('active', 'completed', 'cancelled');
CREATE TYPE event_status AS ENUM ('draft', 'published', 'cancelled', 'completed');

-- Profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  role user_role DEFAULT 'traveler',
  bio TEXT,
  location TEXT,
  languages TEXT[] DEFAULT '{}',
  interests TEXT[] DEFAULT '{}',
  age INTEGER,
  gender gender,
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Local events table (drinking parties hosted by locals)
CREATE TABLE local_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  host_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  event_date DATE NOT NULL,
  start_time TIME NOT NULL,
  location TEXT NOT NULL,
  venue_name TEXT,
  max_participants INTEGER DEFAULT 5,
  current_participants INTEGER DEFAULT 0,
  budget_min INTEGER,
  budget_max INTEGER,
  languages TEXT[] DEFAULT '{}',
  tags TEXT[] DEFAULT '{}',
  image_url TEXT,
  status event_status DEFAULT 'published',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Traveler requests table (drinking party requests from travelers)
CREATE TABLE traveler_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  traveler_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  preferred_date DATE,
  preferred_time TEXT,
  location TEXT NOT NULL,
  budget_min INTEGER,
  budget_max INTEGER,
  group_size INTEGER DEFAULT 1,
  languages TEXT[] DEFAULT '{}',
  tags TEXT[] DEFAULT '{}',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Event join requests (travelers requesting to join local events)
CREATE TABLE event_join_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES local_events(id) ON DELETE CASCADE,
  traveler_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  message TEXT,
  status request_status DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, traveler_id)
);

-- Traveler offers (locals offering to fulfill traveler requests)
CREATE TABLE traveler_offers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_id UUID NOT NULL REFERENCES traveler_requests(id) ON DELETE CASCADE,
  local_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  message TEXT,
  proposed_date DATE,
  proposed_time TEXT,
  proposed_venue TEXT,
  status offer_status DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(request_id, local_id)
);

-- Chat rooms table
CREATE TABLE chat_rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  match_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Matches table (successful matches between travelers and locals)
CREATE TABLE matches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES local_events(id) ON DELETE SET NULL,
  request_id UUID REFERENCES traveler_requests(id) ON DELETE SET NULL,
  traveler_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  local_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  chat_room_id UUID NOT NULL REFERENCES chat_rooms(id) ON DELETE CASCADE,
  status match_status DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add foreign key from chat_rooms to matches
ALTER TABLE chat_rooms ADD CONSTRAINT fk_chat_rooms_match FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE SET NULL;

-- Messages table
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  chat_room_id UUID NOT NULL REFERENCES chat_rooms(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Notifications table
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  data JSONB,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reviews table (for future use)
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reviewer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reviewee_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(reviewer_id, match_id)
);

-- Reports table
CREATE TABLE reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reporter_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reported_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

-- Blocks table
CREATE TABLE blocks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  blocker_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  blocked_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(blocker_id, blocked_id)
);

-- Indexes for better performance
CREATE INDEX idx_local_events_host ON local_events(host_id);
CREATE INDEX idx_local_events_date ON local_events(event_date);
CREATE INDEX idx_local_events_status ON local_events(status);
CREATE INDEX idx_traveler_requests_traveler ON traveler_requests(traveler_id);
CREATE INDEX idx_traveler_requests_active ON traveler_requests(is_active);
CREATE INDEX idx_event_join_requests_event ON event_join_requests(event_id);
CREATE INDEX idx_event_join_requests_traveler ON event_join_requests(traveler_id);
CREATE INDEX idx_traveler_offers_request ON traveler_offers(request_id);
CREATE INDEX idx_traveler_offers_local ON traveler_offers(local_id);
CREATE INDEX idx_matches_traveler ON matches(traveler_id);
CREATE INDEX idx_matches_local ON matches(local_id);
CREATE INDEX idx_messages_chat_room ON messages(chat_room_id);
CREATE INDEX idx_messages_created ON messages(created_at);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_unread ON notifications(user_id, is_read) WHERE is_read = FALSE;

-- Row Level Security (RLS) Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE local_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE traveler_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_join_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE traveler_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocks ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Public profiles are viewable by everyone" ON profiles
  FOR SELECT USING (true);
  
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);
  
CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Local events policies
CREATE POLICY "Published events are viewable by everyone" ON local_events
  FOR SELECT USING (status = 'published' OR host_id = auth.uid());
  
CREATE POLICY "Locals can create events" ON local_events
  FOR INSERT WITH CHECK (auth.uid() = host_id);
  
CREATE POLICY "Hosts can update own events" ON local_events
  FOR UPDATE USING (auth.uid() = host_id);
  
CREATE POLICY "Hosts can delete own events" ON local_events
  FOR DELETE USING (auth.uid() = host_id);

-- Traveler requests policies
CREATE POLICY "Active requests are viewable by everyone" ON traveler_requests
  FOR SELECT USING (is_active = true OR traveler_id = auth.uid());
  
CREATE POLICY "Travelers can create requests" ON traveler_requests
  FOR INSERT WITH CHECK (auth.uid() = traveler_id);
  
CREATE POLICY "Travelers can update own requests" ON traveler_requests
  FOR UPDATE USING (auth.uid() = traveler_id);
  
CREATE POLICY "Travelers can delete own requests" ON traveler_requests
  FOR DELETE USING (auth.uid() = traveler_id);

-- Event join requests policies
CREATE POLICY "Join requests viewable by event host and requester" ON event_join_requests
  FOR SELECT USING (
    auth.uid() = traveler_id OR 
    auth.uid() IN (SELECT host_id FROM local_events WHERE id = event_id)
  );
  
CREATE POLICY "Travelers can create join requests" ON event_join_requests
  FOR INSERT WITH CHECK (auth.uid() = traveler_id);
  
CREATE POLICY "Hosts can update join requests" ON event_join_requests
  FOR UPDATE USING (
    auth.uid() IN (SELECT host_id FROM local_events WHERE id = event_id)
  );

-- Traveler offers policies
CREATE POLICY "Offers viewable by request owner and offerer" ON traveler_offers
  FOR SELECT USING (
    auth.uid() = local_id OR 
    auth.uid() IN (SELECT traveler_id FROM traveler_requests WHERE id = request_id)
  );
  
CREATE POLICY "Locals can create offers" ON traveler_offers
  FOR INSERT WITH CHECK (auth.uid() = local_id);
  
CREATE POLICY "Travelers can update offers on their requests" ON traveler_offers
  FOR UPDATE USING (
    auth.uid() IN (SELECT traveler_id FROM traveler_requests WHERE id = request_id)
  );

-- Matches policies
CREATE POLICY "Matches viewable by participants" ON matches
  FOR SELECT USING (auth.uid() = traveler_id OR auth.uid() = local_id);

-- Chat rooms policies
CREATE POLICY "Chat rooms viewable by match participants" ON chat_rooms
  FOR SELECT USING (
    id IN (
      SELECT chat_room_id FROM matches 
      WHERE traveler_id = auth.uid() OR local_id = auth.uid()
    )
  );

-- Messages policies
CREATE POLICY "Messages viewable by chat participants" ON messages
  FOR SELECT USING (
    chat_room_id IN (
      SELECT chat_room_id FROM matches 
      WHERE traveler_id = auth.uid() OR local_id = auth.uid()
    )
  );
  
CREATE POLICY "Users can send messages to their chats" ON messages
  FOR INSERT WITH CHECK (
    auth.uid() = sender_id AND
    chat_room_id IN (
      SELECT chat_room_id FROM matches 
      WHERE traveler_id = auth.uid() OR local_id = auth.uid()
    )
  );

-- Notifications policies
CREATE POLICY "Users can view own notifications" ON notifications
  FOR SELECT USING (auth.uid() = user_id);
  
CREATE POLICY "Users can update own notifications" ON notifications
  FOR UPDATE USING (auth.uid() = user_id);

-- Reviews policies
CREATE POLICY "Reviews are viewable by everyone" ON reviews
  FOR SELECT USING (true);
  
CREATE POLICY "Users can create reviews for their matches" ON reviews
  FOR INSERT WITH CHECK (
    auth.uid() = reviewer_id AND
    match_id IN (
      SELECT id FROM matches 
      WHERE traveler_id = auth.uid() OR local_id = auth.uid()
    )
  );

-- Reports policies
CREATE POLICY "Users can create reports" ON reports
  FOR INSERT WITH CHECK (auth.uid() = reporter_id);

-- Blocks policies
CREATE POLICY "Users can view own blocks" ON blocks
  FOR SELECT USING (auth.uid() = blocker_id);
  
CREATE POLICY "Users can create blocks" ON blocks
  FOR INSERT WITH CHECK (auth.uid() = blocker_id);
  
CREATE POLICY "Users can delete own blocks" ON blocks
  FOR DELETE USING (auth.uid() = blocker_id);

-- Functions for triggers
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  
CREATE TRIGGER update_local_events_updated_at BEFORE UPDATE ON local_events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  
CREATE TRIGGER update_traveler_requests_updated_at BEFORE UPDATE ON traveler_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  
CREATE TRIGGER update_event_join_requests_updated_at BEFORE UPDATE ON event_join_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  
CREATE TRIGGER update_traveler_offers_updated_at BEFORE UPDATE ON traveler_offers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  
CREATE TRIGGER update_matches_updated_at BEFORE UPDATE ON matches
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  
CREATE TRIGGER update_chat_rooms_updated_at BEFORE UPDATE ON chat_rooms
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Function to create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
