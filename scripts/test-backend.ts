import express from 'express';
import adminRouter from '@/modules/admin/routes';

const app = express();
app.use(express.json());
app.use('/api/admin', adminRouter);

app.get('/test-users', async (req, res) => {
  const users = await import('@/modules/admin/admin.service').then(m => m.getAllUsers());
  res.json({ users });
});

app.listen(5000, () => {
  console.log('Test server running on http://localhost:5000');
});