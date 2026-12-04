import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useProject } from "../ProjectContext";
import IssueDetailPanel from "../components/IssueDetailPanel";

/** Full-page issue view: /work/projects/:projectId/issues/:issueKey */
const IssuePage: React.FC = () => {
  const { issueKey } = useParams();
  const { meta, bump, reloadMeta } = useProject();
  const navigate = useNavigate();
  return (
    <IssueDetailPanel
      inline
      issueKey={issueKey!}
      meta={meta}
      onClose={() => navigate("../board")}
      onChanged={() => {
        bump();
        reloadMeta();
      }}
    />
  );
};

export default IssuePage;
