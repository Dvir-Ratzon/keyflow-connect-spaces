
-- Function to get active projects count
CREATE OR REPLACE FUNCTION get_active_projects_count(contractor_uuid UUID, period_start TIMESTAMP, period_end TIMESTAMP)
RETURNS INTEGER AS $$
BEGIN
  RETURN (
    SELECT COUNT(*)
    FROM projects
    WHERE contractor_id = contractor_uuid
    AND status = 'active'
    AND created_at BETWEEN period_start AND period_end
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get active tenants count
CREATE OR REPLACE FUNCTION get_active_tenants_count(contractor_uuid UUID, period_start TIMESTAMP, period_end TIMESTAMP)
RETURNS INTEGER AS $$
BEGIN
  RETURN (
    SELECT COUNT(DISTINCT pt.tenant_id)
    FROM project_tenants pt
    JOIN projects p ON pt.project_id = p.id
    WHERE p.contractor_id = contractor_uuid
    AND pt.joined_at BETWEEN period_start AND period_end
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get monthly announcements count
CREATE OR REPLACE FUNCTION get_monthly_announcements_count(contractor_uuid UUID, period_start TIMESTAMP, period_end TIMESTAMP)
RETURNS INTEGER AS $$
BEGIN
  RETURN (
    SELECT COUNT(*)
    FROM announcements
    WHERE contractor_id = contractor_uuid
    AND created_at BETWEEN period_start AND period_end
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get monthly service requests count
CREATE OR REPLACE FUNCTION get_monthly_service_requests_count(contractor_uuid UUID, period_start TIMESTAMP, period_end TIMESTAMP)
RETURNS INTEGER AS $$
BEGIN
  RETURN (
    SELECT COUNT(*)
    FROM service_requests sr
    JOIN projects p ON sr.project_id = p.id
    WHERE p.contractor_id = contractor_uuid
    AND sr.created_at BETWEEN period_start AND period_end
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get service requests completion percentage
CREATE OR REPLACE FUNCTION get_service_requests_completion_percentage(contractor_uuid UUID, period_start TIMESTAMP, period_end TIMESTAMP)
RETURNS DECIMAL AS $$
DECLARE
  total_requests INTEGER;
  completed_requests INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_requests
  FROM service_requests sr
  JOIN projects p ON sr.project_id = p.id
  WHERE p.contractor_id = contractor_uuid
  AND sr.created_at BETWEEN period_start AND period_end;

  SELECT COUNT(*) INTO completed_requests
  FROM service_requests sr
  JOIN projects p ON sr.project_id = p.id
  WHERE p.contractor_id = contractor_uuid
  AND sr.status = 'completed'
  AND sr.created_at BETWEEN period_start AND period_end;

  IF total_requests = 0 THEN
    RETURN 0;
  ELSE
    RETURN ROUND((completed_requests::DECIMAL / total_requests::DECIMAL) * 100, 2);
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
