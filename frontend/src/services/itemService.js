import api from './api';

export const itemService = {
  async list() {
    const { data } = await api.get('/items');
    return data.items;
  },
  async get(id) {
    const { data } = await api.get(`/items/${id}`);
    return data.item;
  },
  async create(item) {
    const { data } = await api.post('/items', item);
    return data;
  },
  async update(id, item) {
    const { data } = await api.patch(`/items/${id}`, item);
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/items/${id}`);
    return data;
  },
  async archived() {
    const { data } = await api.get('/items/archived');
    return data.items;
  },
};
