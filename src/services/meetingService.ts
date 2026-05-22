import apiClient from './api';

export const meetingService = {
  // Aapke controller mein @Get('my-calendar') hai, toh path /meetings/my-calendar hoga
  getMeetings: () => apiClient.get('/meetings/my-calendar'),

  // Aapke controller mein @Post('schedule') hai, toh path /meetings/schedule hoga
  requestMeeting: (data: any) => apiClient.post('/meetings/schedule', data),

  // PATCH :id/status path waisa hi rahega
  updateStatus: (id: string, status: string) => apiClient.patch(`/meetings/${id}/status`, { status }),
  
  // Delete route
  deleteMeeting: (id: string) => apiClient.delete(`/meetings/${id}`)
};