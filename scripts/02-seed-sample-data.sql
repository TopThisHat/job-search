-- Updated sample data to focus on campaign use cases for identifying prospects
-- Sample data for testing the job fulfillment application

-- Insert sample use cases focused on campaign scenarios
INSERT INTO use_cases (name, description) VALUES 
('Enterprise Deal Prospects', 'Identify high-value enterprise prospects for Q1 deal campaign'),
('SMB Outreach Campaign', 'Target small-medium businesses for product expansion'),
('Investor Relations Campaign', 'Identify potential investors and stakeholders for funding round')
ON CONFLICT DO NOTHING;

-- Insert sample entities for Enterprise Deal Prospects use case
INSERT INTO entities (use_case_id, name, description) VALUES 
(1, 'Fortune 500 CTOs', 'Chief Technology Officers at Fortune 500 companies'),
(1, 'VP Engineering Contacts', 'VP-level engineering leaders at target companies'),
(1, 'Decision Makers', 'Key decision makers with budget authority')
ON CONFLICT DO NOTHING;

-- Insert sample attributes for campaign-focused entities
INSERT INTO attributes (entity_id, name, description) VALUES 
(1, 'High Net Worth', 'Individual has significant personal or company wealth'),
(1, 'Known Team Member', 'Has existing relationship with our team or network'),
(1, 'Budget Authority', 'Has authority to approve enterprise-level purchases'),
(1, 'Tech Stack Match', 'Company uses technology stack compatible with our solution'),
(2, 'Team Size', 'Manages engineering team of 50+ people'),
(2, 'Recent Funding', 'Company received funding in last 12 months'),
(2, 'Growth Stage', 'Company is in rapid growth phase'),
(3, 'Decision Timeline', 'Has immediate or near-term decision timeline'),
(3, 'Pain Point Match', 'Experiences pain points our solution addresses'),
(3, 'Competitive Analysis', 'Currently evaluating competitive solutions')
ON CONFLICT DO NOTHING;

-- Insert sample job for demonstration
INSERT INTO jobs (use_case_id, status) VALUES 
(1, 'completed')
ON CONFLICT DO NOTHING;

-- Insert sample job results with campaign-focused data
INSERT INTO job_results (job_id, entity_id, name, text_field, links) VALUES 
(1, 1, 'Sarah Chen - Acme Corp CTO', 'High-priority prospect with $50M+ budget authority and existing relationship through industry connections', '["https://linkedin.com/in/sarahchen", "https://acmecorp.com/leadership"]'),
(1, 2, 'Michael Rodriguez - TechFlow VP', 'Strong technical leader managing 80+ engineers, company recently raised Series B', '["https://linkedin.com/in/mrodriguez", "https://techflow.io/team"]'),
(1, 3, 'Jennifer Kim - DataScale CEO', 'Decision maker actively seeking solutions, timeline Q1 2024, budget confirmed', '["https://linkedin.com/in/jenniferkim", "https://datascale.com/about", "https://crunchbase.com/organization/datascale"]')
ON CONFLICT DO NOTHING;

-- Insert sample job result attributes with campaign-relevant scoring
INSERT INTO job_result_attributes (job_result_id, attribute_id, value) VALUES 
-- Sarah Chen - Acme Corp CTO (job_result_id: 1)
(1, 1, 1), -- High Net Worth: Yes
(1, 2, 1), -- Known Team Member: Yes  
(1, 3, 1), -- Budget Authority: Yes
(1, 4, 1), -- Tech Stack Match: Yes
-- Michael Rodriguez - TechFlow VP (job_result_id: 2)
(2, 5, 1), -- Team Size: Yes (80+ people)
(2, 6, 1), -- Recent Funding: Yes (Series B)
(2, 7, 1), -- Growth Stage: Yes
-- Jennifer Kim - DataScale CEO (job_result_id: 3)
(3, 8, 1), -- Decision Timeline: Yes (Q1 2024)
(3, 9, 1), -- Pain Point Match: Yes
(3, 10, 1) -- Competitive Analysis: Yes
ON CONFLICT DO NOTHING;
