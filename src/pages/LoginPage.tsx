import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, Loader2, Shield, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/contexts/AuthContext';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { sendPhoneOtp, verifyPhoneOtp } = useAuth();

  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [countdown, setCountdown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isValidPhone = /^1[3-9]\d{9}$/.test(phone);

  const startCountdown = () => {
    setCountdown(60);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSendOtp = async () => {
    if (!isValidPhone) {
      setError('请输入正确的11位手机号');
      return;
    }
    if (!agreed) {
      setError('请先同意用户协议和隐私政策');
      return;
    }
    setError('');
    setLoading(true);

    const { error: sendError } = await sendPhoneOtp(phone);
    setLoading(false);

    if (sendError) {
      setError(sendError.message || '验证码发送失败，请重试');
      return;
    }

    setStep('otp');
    startCountdown();
  };

  const handleVerifyOtp = async () => {
    if (!/^\d{6}$/.test(otp)) {
      setError('请输入6位验证码');
      return;
    }
    setError('');
    setLoading(true);

    const { error: verifyError } = await verifyPhoneOtp(phone, otp);
    setLoading(false);

    if (verifyError) {
      setError(verifyError.message || '验证码错误，请重试');
      return;
    }

    navigate('/');
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setLoading(true);
    const { error: sendError } = await sendPhoneOtp(phone);
    setLoading(false);
    if (sendError) {
      setError(sendError.message || '验证码发送失败');
      return;
    }
    startCountdown();
  };

  return (
    <div className="flex flex-col min-h-screen bg-background items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary text-primary-foreground mb-4 shadow-sm">
            <Brain className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold mb-1">英语单词学习</h1>
          <p className="text-sm text-muted-foreground">手机号登录，开启学习之旅</p>
        </div>

        {/* Form */}
        <div className="space-y-4">
          {step === 'phone' ? (
            <>
              <div>
                <label className="text-sm font-medium mb-1.5 block">手机号码</label>
                <Input
                  type="tel"
                  placeholder="请输入11位手机号"
                  maxLength={11}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value.replace(/\D/g, ''));
                    setError('');
                  }}
                  className="h-11 text-base rounded-xl"
                />
              </div>

              <div className="flex items-start gap-2 pt-1">
                <Checkbox
                  id="agreement"
                  checked={agreed}
                  onCheckedChange={(checked) => setAgreed(checked === true)}
                  className="mt-0.5"
                />
                <label htmlFor="agreement" className="text-xs text-muted-foreground leading-relaxed cursor-pointer">
                  我已阅读并同意
                  <span className="text-primary">《用户协议》</span>
                  和
                  <span className="text-primary">《隐私政策》</span>
                </label>
              </div>

              {error && (
                <p className="text-xs text-red-500 text-center">{error}</p>
              )}

              <Button
                size="lg"
                className="w-full h-11 text-base font-semibold rounded-xl"
                disabled={!isValidPhone || !agreed || loading}
                onClick={handleSendOtp}
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Shield className="w-4 h-4 mr-2" />
                    获取验证码
                  </>
                )}
              </Button>
            </>
          ) : (
            <>
              <div>
                <label className="text-sm font-medium mb-1.5 block">验证码</label>
                <div className="flex gap-3">
                  <Input
                    type="text"
                    inputMode="numeric"
                    placeholder="请输入6位验证码"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value.replace(/\D/g, ''));
                      setError('');
                    }}
                    className="h-11 text-base rounded-xl flex-1"
                  />
                  <Button
                    variant="outline"
                    className="h-11 px-4 rounded-xl whitespace-nowrap"
                    disabled={countdown > 0 || loading}
                    onClick={handleResend}
                  >
                    {countdown > 0 ? `${countdown}秒后重发` : '重新发送'}
                  </Button>
                </div>
              </div>

              <p className="text-xs text-muted-foreground">
                验证码已发送至 {phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')}
              </p>

              {error && (
                <p className="text-xs text-red-500 text-center">{error}</p>
              )}

              <Button
                size="lg"
                className="w-full h-11 text-base font-semibold rounded-xl"
                disabled={!/^\d{6}$/.test(otp) || loading}
                onClick={handleVerifyOtp}
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 mr-2" />
                    登录
                  </>
                )}
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="w-full h-9 text-sm"
                onClick={() => {
                  setStep('phone');
                  setOtp('');
                  setError('');
                }}
              >
                返回修改手机号
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
