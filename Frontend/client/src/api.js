const delay = (data) => new Promise((res) => setTimeout(() => res(data), 300))

// Hardcoded demo data
let hotel = { name: 'Ayubo Beach Resort', city: 'Galle' }

let guests = [
  { id: 1, name: 'Nimal Perera', room: '101', status: 'Happy' },
  { id: 2, name: 'Sara Fernando', room: '204', status: 'Needs towels' },
  { id: 3, name: 'John Smith', room: '305', status: 'AC not working' },
]

export const api = {
  async login({ email, password }) {
    if (email === 'admin@ayubo.com' && password === 'password123') {
      return delay({ token: 'demo-token-123' })
    }
    await delay()
    throw new Error('Invalid email or password')
  },

  async register({ name, email, hotelName, city }) {
    hotel = { name: hotelName, city }
    return delay({ token: 'demo-token-123' })
  },

  getHotel: () => delay({ ...hotel }),
  getGuests: () => delay([...guests]),
}