import { useState, useEffect } from "react";
import { getPatients } from "../api/orthanc";

export function usePatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    getPatients()
      .then((r) => { setPatients(r.data.patients || []); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return { patients, loading, error };
}
