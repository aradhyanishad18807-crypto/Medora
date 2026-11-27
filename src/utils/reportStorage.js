
const STORAGE_KEY = "medora-reports";

export const getReports = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error("Error loading reports:", error);
    return [];
  }
};

export const saveReports = (reports) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));

    window.dispatchEvent(
      new Event("medora-reports-updated")
    );

    return true;
  } catch (error) {
    console.error("Error saving reports:", error);
    return false;
  }
};

export const addReport = (report) => {
  const reports = getReports();
  return saveReports([...reports, report]);
};

export const updateReport = (id, updates) => {
  const reports = getReports();

  const updatedReports = reports.map(report =>
    report.id === id
      ? { ...report, ...updates }
      : report
  );

  return saveReports(updatedReports);
};

export const deleteReport = (id) => {
  const reports = getReports();

  const updatedReports = reports.filter(
    report => report.id !== id
  );

  return saveReports(updatedReports);
};
