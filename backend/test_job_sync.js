import axios from 'axios';

const testJobSync = async () => {
  try {
    // 1. Login to get token
    const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'admin@recruitment.com',
      password: 'password123'
    });
    const token = loginRes.data.token;

    // 2. Attempt to create job
    const jobRes = await axios.post('http://localhost:5000/api/jobs', {
      title: 'Python Developer',
      location: 'Bangalore',
      requirements: ['Python', 'Git'],
      description: 'We are looking for a Python Developer to join our core platform team.'
    }, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    console.log('Job Created Status:', jobRes.status);
    console.log('Job Data:', JSON.stringify(jobRes.data, null, 2));
  } catch (err) {
    console.log('Error Status:', err.response?.status);
    console.log('Error Data:', JSON.stringify(err.response?.data, null, 2));
  }
};

testJobSync();
