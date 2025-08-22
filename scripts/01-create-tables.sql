-- Create the database schema for the job fulfillment application

-- Use cases table - stores different use cases that users can create
CREATE TABLE IF NOT EXISTS use_cases (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Campaign attributes table - stores attributes defined at the campaign/use case level
CREATE TABLE IF NOT EXISTS campaign_attributes (
    id SERIAL PRIMARY KEY,
    use_case_id INTEGER NOT NULL REFERENCES use_cases(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Entities table - stores entities within each use case
CREATE TABLE IF NOT EXISTS entities (
    id SERIAL PRIMARY KEY,
    use_case_id INTEGER NOT NULL REFERENCES use_cases(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Attributes table - stores attributes for each entity
CREATE TABLE IF NOT EXISTS attributes (
    id SERIAL PRIMARY KEY,
    entity_id INTEGER NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Jobs table - stores job submissions and their status
CREATE TABLE IF NOT EXISTS jobs (
    id SERIAL PRIMARY KEY,
    use_case_id INTEGER NOT NULL REFERENCES use_cases(id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL DEFAULT 'pending', -- pending, running, completed, failed
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT
);

-- Job results table - stores the results of completed jobs
CREATE TABLE IF NOT EXISTS job_results (
    id SERIAL PRIMARY KEY,
    job_id INTEGER NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    entity_id INTEGER NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description VARCHAR(255), -- Added separate description field
    ai_takeaways TEXT, -- Renamed from text_field to ai_takeaways
    links JSONB DEFAULT '[]', -- Array of links stored as JSON
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Job result attributes table - stores attribute values (0 or 1) for each job result
CREATE TABLE IF NOT EXISTS job_result_attributes (
    id SERIAL PRIMARY KEY,
    job_result_id INTEGER NOT NULL REFERENCES job_results(id) ON DELETE CASCADE,
    attribute_id INTEGER NOT NULL REFERENCES attributes(id) ON DELETE CASCADE,
    value INTEGER NOT NULL CHECK (value IN (0, 1)), -- Only 0 or 1 allowed
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(job_result_id, attribute_id) -- Prevent duplicate attribute values for same result
);

-- Added user_notes table for persistent notes by entity
-- User notes table - stores persistent user notes for entities across all job runs
CREATE TABLE IF NOT EXISTS user_notes (
    id SERIAL PRIMARY KEY,
    entity_id INTEGER NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
    note TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(entity_id) -- One note per entity
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_campaign_attributes_use_case_id ON campaign_attributes(use_case_id);
CREATE INDEX IF NOT EXISTS idx_entities_use_case_id ON entities(use_case_id);
CREATE INDEX IF NOT EXISTS idx_attributes_entity_id ON attributes(entity_id);
CREATE INDEX IF NOT EXISTS idx_jobs_use_case_id ON jobs(use_case_id);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
CREATE INDEX IF NOT EXISTS idx_job_results_job_id ON job_results(job_id);
CREATE INDEX IF NOT EXISTS idx_job_results_entity_id ON job_results(entity_id);
CREATE INDEX IF NOT EXISTS idx_job_result_attributes_job_result_id ON job_result_attributes(job_result_id);
CREATE INDEX IF NOT EXISTS idx_job_result_attributes_attribute_id ON job_result_attributes(attribute_id);
CREATE INDEX IF NOT EXISTS idx_user_notes_entity_id ON user_notes(entity_id); -- Added index for user notes
