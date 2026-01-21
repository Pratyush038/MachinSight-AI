export async function fetchTopDetections(userId: string) {
  try {
    // Mock implementation - replace with actual API call
    // const response = await fetch(`/api/detections/top?userId=${userId}`);
    // const data = await response.json();
    
    // Return mock data for now
    return {
      pests: [
        { name: "Aphids", count: 5 },
        { name: "Spider Mites", count: 3 }
      ],
      diseases: [
        { name: "Powdery Mildew", count: 2 },
        { name: "Leaf Spot", count: 4 }
      ]
    };
  } catch (error) {
    console.error("Error fetching top detections:", error);
    return {
      pests: [],
      diseases: []
    };
  }
}
