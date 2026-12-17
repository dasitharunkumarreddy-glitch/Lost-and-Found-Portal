import api from './api';

export const claimService = {
  async list() {
    const { data } = await api.get('/claims');
    return data.claims;
  },
  async get(id) {
    const { data } = await api.get(`/claims/${id}`);
    return data.claim;
  },
  async create(claim) {
    const { data } = await api.post('/claims', claim);
    return data;
  },
  async update(id, description) {
    const { data } = await api.patch(`/claims/${id}`, { description });
    return data;
  },
  async withdraw(id) {
    const { data } = await api.delete(`/claims/${id}`);
    return data;
  },
  async verify(id, status) {
    const { data } = await api.patch(`/claims/${id}/verify`, { status });
    return data;
  },
};
