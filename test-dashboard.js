import axios from 'axios';

async function run() {
  try {
    console.log('Logging in...');
    const loginRes = await axios.post('http://localhost:3000/api/auth/login', {
      username: 'it.dev@kalapatec.id',
      password: 'password12345'
    });
    
    console.log('Login success! Status:', loginRes.status);
    const token = loginRes.data.accessToken;
    console.log('Token received:', token ? 'YES' : 'NO');
    
    console.log('Fetching dashboard page with authorization token...');
    const dashRes = await axios.get('http://localhost:3000/dashboard', {
      headers: {
        'Cookie': `access_token=${token}`
      },
      maxRedirects: 0,
      validateStatus: () => true
    });
    
    console.log('Dashboard response status:', dashRes.status);
    console.log('Dashboard headers:', dashRes.headers);
    if (dashRes.status === 302) {
      console.log('Redirect location:', dashRes.headers.location);
    } else {
      console.log('Dashboard HTML sample:', dashRes.data.substring(0, 500));
    }
  } catch (err) {
    console.error('Error occurred:', err.message);
    if (err.response) {
      console.error('Response data:', err.response.data);
    }
  }
}

run();
