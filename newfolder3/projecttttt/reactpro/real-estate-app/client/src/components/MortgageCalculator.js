import React, { useState } from 'react';
import {
  Box, Typography, TextField, Button, Paper, Grid, Divider
} from '@mui/material';
import { motion } from 'framer-motion';

export default function MortgageCalculator({ propertyPrice }) {
  const [loanAmount, setLoanAmount] = useState(propertyPrice || 0);
  const [interestRate, setInterestRate] = useState(7.5);
  const [loanTerm, setLoanTerm] = useState(20);
  const [monthlyPayment, setMonthlyPayment] = useState(0);
  const [totalPayment, setTotalPayment] = useState(0);
  const [totalInterest, setTotalInterest] = useState(0);

  const calculateMortgage = () => {
    const principal = parseFloat(loanAmount);
    const rate = parseFloat(interestRate) / 100 / 12;
    const term = parseFloat(loanTerm) * 12;

    if (principal > 0 && rate > 0 && term > 0) {
      const monthly = (principal * rate * Math.pow(1 + rate, term)) / (Math.pow(1 + rate, term) - 1);
      const total = monthly * term;
      const interest = total - principal;

      setMonthlyPayment(monthly.toFixed(2));
      setTotalPayment(total.toFixed(2));
      setTotalInterest(interest.toFixed(2));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
          Mortgage Calculator
        </Typography>
        <Divider sx={{ mb: 2 }} />

        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              label="Loan Amount (₹)"
              type="number"
              value={loanAmount}
              onChange={(e) => setLoanAmount(e.target.value)}
              fullWidth
              variant="outlined"
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              label="Interest Rate (%)"
              type="number"
              value={interestRate}
              onChange={(e) => setInterestRate(e.target.value)}
              fullWidth
              variant="outlined"
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              label="Loan Term (Years)"
              type="number"
              value={loanTerm}
              onChange={(e) => setLoanTerm(e.target.value)}
              fullWidth
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12}>
            <Button variant="contained" onClick={calculateMortgage} fullWidth>
              Calculate
            </Button>
          </Grid>
        </Grid>

        {monthlyPayment > 0 && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom>Results</Typography>
            <Typography>Monthly Payment: ₹{Number(monthlyPayment).toLocaleString()}</Typography>
            <Typography>Total Payment: ₹{Number(totalPayment).toLocaleString()}</Typography>
            <Typography>Total Interest: ₹{Number(totalInterest).toLocaleString()}</Typography>
          </Box>
        )}
      </Paper>
    </motion.div>
  );
}
