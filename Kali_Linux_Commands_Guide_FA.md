# راهنمای جامع دستورهای Kali Linux

این فایل یک راهنمای مرحله به مرحله برای یادگیری دستورهای مهم Kali Linux است؛ از سطح ابتدایی تا متوسط و پیشرفته. هدف این راهنما آموزش مدیریت سیستم، کار با ترمینال، شبکه، عیب‌یابی، و استفاده قانونی از ابزارهای امنیتی است.

> نکته مهم: ابزارهای امنیتی کالی فقط باید روی سیستم‌ها، شبکه‌ها و لابراتوارهایی استفاده شوند که مالک آن هستید یا اجازه رسمی تست دارید. استفاده بدون اجازه می‌تواند غیرقانونی و زیان‌آور باشد.

---

## 1. شروع با ترمینال

### شناخت کاربر و مسیر فعلی

```bash
whoami
```
نام کاربر فعلی را نشان می‌دهد.

```bash
pwd
```
مسیر پوشه فعلی را نمایش می‌دهد.

```bash
hostname
```
نام سیستم را نشان می‌دهد.

```bash
date
```
تاریخ و ساعت سیستم را نمایش می‌دهد.

```bash
clear
```
صفحه ترمینال را پاک می‌کند.

```bash
history
```
دستورهایی را که قبلا اجرا کرده‌اید نمایش می‌دهد.

```bash
man ls
```
راهنمای رسمی یک دستور را باز می‌کند. در این مثال راهنمای دستور `ls` باز می‌شود.

```bash
command --help
```
راهنمای خلاصه یک دستور را نشان می‌دهد. مثلا:

```bash
nmap --help
```

---

## 2. مدیریت فایل‌ها و پوشه‌ها

### دیدن فایل‌ها

```bash
ls
```
فایل‌ها و پوشه‌های مسیر فعلی را نشان می‌دهد.

```bash
ls -l
```
نمایش کامل همراه با حجم، مالک، سطح دسترسی و زمان تغییر.

```bash
ls -la
```
همه فایل‌ها، حتی فایل‌های مخفی، را نشان می‌دهد.

```bash
tree
```
ساختار پوشه‌ها را به شکل درختی نمایش می‌دهد. اگر نصب نبود:

```bash
sudo apt install tree
```

### رفتن بین پوشه‌ها

```bash
cd /home/kali
```
وارد مسیر مشخص‌شده می‌شود.

```bash
cd ..
```
یک سطح به عقب برمی‌گردد.

```bash
cd ~
```
به پوشه خانه کاربر فعلی می‌رود.

```bash
cd -
```
به مسیر قبلی برمی‌گردد.

### ساخت فایل و پوشه

```bash
mkdir reports
```
یک پوشه به نام `reports` می‌سازد.

```bash
mkdir -p lab/results/nmap
```
چند پوشه تو در تو می‌سازد.

```bash
touch notes.txt
```
یک فایل خالی می‌سازد یا زمان تغییر فایل موجود را به‌روز می‌کند.

### کپی، انتقال، تغییر نام و حذف

```bash
cp file.txt backup.txt
```
یک فایل را کپی می‌کند.

```bash
cp -r folder backup_folder
```
یک پوشه را همراه با محتویات آن کپی می‌کند.

```bash
mv old.txt new.txt
```
نام فایل را تغییر می‌دهد.

```bash
mv file.txt /tmp/
```
فایل را به مسیر دیگر انتقال می‌دهد.

```bash
rm file.txt
```
فایل را حذف می‌کند.

```bash
rm -r folder
```
پوشه را حذف می‌کند.

```bash
rm -rf folder
```
پوشه را بدون پرسش و به‌صورت اجباری حذف می‌کند. با احتیاط زیاد استفاده شود.

### دیدن محتوای فایل

```bash
cat file.txt
```
همه محتوای فایل را نمایش می‌دهد.

```bash
less file.txt
```
فایل‌های بزرگ را صفحه به صفحه نشان می‌دهد.

```bash
head file.txt
```
ده خط اول فایل را نمایش می‌دهد.

```bash
tail file.txt
```
ده خط آخر فایل را نمایش می‌دهد.

```bash
tail -f /var/log/syslog
```
تغییرات فایل لاگ را زنده دنبال می‌کند.

---

## 3. جستجو و پردازش متن

```bash
find /home/kali -name "*.txt"
```
در مسیر مشخص‌شده دنبال فایل‌های `.txt` می‌گردد.

```bash
locate nmap
```
سریع دنبال فایل یا مسیر می‌گردد. اگر دیتابیس آن قدیمی بود:

```bash
sudo updatedb
```

```bash
grep "error" app.log
```
کلمه `error` را در فایل جستجو می‌کند.

```bash
grep -R "password" /etc/
```
در همه فایل‌های داخل مسیر `/etc` جستجوی بازگشتی انجام می‌دهد.

```bash
grep -i "admin" users.txt
```
جستجو بدون حساسیت به حروف کوچک و بزرگ.

```bash
wc -l file.txt
```
تعداد خطوط فایل را نشان می‌دهد.

```bash
sort names.txt
```
خطوط را مرتب می‌کند.

```bash
uniq names.txt
```
خطوط تکراری پشت سر هم را حذف می‌کند.

```bash
cut -d ":" -f 1 /etc/passwd
```
ستون اول فایل را با جداکننده `:` استخراج می‌کند.

```bash
awk '{print $1}' file.txt
```
ستون اول هر خط را چاپ می‌کند.

```bash
sed 's/old/new/g' file.txt
```
کلمه `old` را با `new` در خروجی جایگزین می‌کند.

---

## 4. ویرایش فایل‌ها

```bash
nano file.txt
```
فایل را با ویرایشگر ساده Nano باز می‌کند.

```bash
vim file.txt
```
فایل را با Vim باز می‌کند. برای خروج:

```vim
:q
```

برای ذخیره و خروج در Vim:

```vim
:wq
```

---

## 5. کاربران، گروه‌ها و دسترسی‌ها

### مدیریت کاربران

```bash
id
```
شناسه کاربر و گروه‌های فعلی را نشان می‌دهد.

```bash
sudo adduser ali
```
یک کاربر جدید می‌سازد.

```bash
sudo passwd ali
```
رمز عبور کاربر را تغییر می‌دهد.

```bash
sudo userdel ali
```
کاربر را حذف می‌کند.

```bash
sudo usermod -aG sudo ali
```
کاربر را عضو گروه sudo می‌کند.

### مالکیت و سطح دسترسی

```bash
ls -l
```
سطح دسترسی فایل‌ها را نشان می‌دهد.

```bash
chmod 755 script.sh
```
به مالک دسترسی کامل و به دیگران دسترسی خواندن/اجرا می‌دهد.

```bash
chmod +x script.sh
```
فایل را قابل اجرا می‌کند.

```bash
chown kali:kali file.txt
```
مالک و گروه فایل را تغییر می‌دهد.

```bash
sudo chown -R kali:kali folder
```
مالکیت یک پوشه و همه محتویات آن را تغییر می‌دهد.

---

## 6. مدیریت بسته‌ها در Kali

Kali بر پایه Debian است و از `apt` برای نصب و مدیریت بسته‌ها استفاده می‌کند.

```bash
sudo apt update
```
لیست بسته‌ها را از مخازن به‌روز می‌کند.

```bash
sudo apt upgrade
```
بسته‌های نصب‌شده را به‌روز می‌کند.

```bash
sudo apt full-upgrade
```
به‌روزرسانی کامل‌تر انجام می‌دهد و ممکن است بسته‌هایی را نصب یا حذف کند.

```bash
sudo apt install nmap
```
بسته `nmap` را نصب می‌کند.

```bash
sudo apt remove nmap
```
بسته را حذف می‌کند.

```bash
sudo apt purge nmap
```
بسته را همراه با فایل‌های تنظیمات حذف می‌کند.

```bash
sudo apt autoremove
```
بسته‌های اضافی و بدون استفاده را حذف می‌کند.

```bash
apt search wordlist
```
دنبال بسته مرتبط می‌گردد.

```bash
apt show nmap
```
اطلاعات یک بسته را نشان می‌دهد.

```bash
dpkg -l
```
بسته‌های نصب‌شده را فهرست می‌کند.

```bash
dpkg -i package.deb
```
یک بسته محلی `.deb` را نصب می‌کند.

```bash
sudo apt --fix-broken install
```
وابستگی‌های خراب یا ناقص را ترمیم می‌کند.

---

## 7. مدیریت پردازش‌ها و سرویس‌ها

```bash
ps aux
```
پردازش‌های در حال اجرا را نشان می‌دهد.

```bash
top
```
مصرف CPU و RAM را زنده نمایش می‌دهد.

```bash
htop
```
نسخه بهتر و تعاملی‌تر `top` است. اگر نصب نبود:

```bash
sudo apt install htop
```

```bash
kill PID
```
یک پردازش را با شماره PID متوقف می‌کند.

```bash
kill -9 PID
```
پردازش را به‌صورت اجباری متوقف می‌کند.

```bash
pkill firefox
```
پردازش‌ها را بر اساس نام متوقف می‌کند.

```bash
systemctl status ssh
```
وضعیت سرویس SSH را نشان می‌دهد.

```bash
sudo systemctl start ssh
```
سرویس SSH را شروع می‌کند.

```bash
sudo systemctl stop ssh
```
سرویس SSH را متوقف می‌کند.

```bash
sudo systemctl restart ssh
```
سرویس را دوباره راه‌اندازی می‌کند.

```bash
sudo systemctl enable ssh
```
سرویس را برای شروع خودکار هنگام بوت فعال می‌کند.

```bash
sudo systemctl disable ssh
```
شروع خودکار سرویس را غیرفعال می‌کند.

---

## 8. دیسک، حافظه و اطلاعات سیستم

```bash
uname -a
```
اطلاعات کرنل و سیستم را نشان می‌دهد.

```bash
lsb_release -a
```
نسخه توزیع لینوکس را نشان می‌دهد.

```bash
df -h
```
فضای دیسک را به شکل قابل خواندن نمایش می‌دهد.

```bash
du -sh folder
```
حجم یک پوشه را نشان می‌دهد.

```bash
free -h
```
وضعیت RAM و Swap را نشان می‌دهد.

```bash
lsblk
```
دیسک‌ها و پارتیشن‌ها را نمایش می‌دهد.

```bash
blkid
```
UUID و نوع فایل‌سیستم پارتیشن‌ها را نشان می‌دهد.

```bash
mount /dev/sdb1 /mnt
```
یک پارتیشن را روی مسیر `/mnt` متصل می‌کند.

```bash
umount /mnt
```
پارتیشن را جدا می‌کند.

---

## 9. شبکه در لینوکس و کالی

### دیدن وضعیت شبکه

```bash
ip addr
```
آدرس‌های IP کارت‌های شبکه را نشان می‌دهد.

```bash
ip route
```
مسیر پیش‌فرض و جدول مسیریابی را نشان می‌دهد.

```bash
ifconfig
```
وضعیت کارت‌های شبکه را نمایش می‌دهد. در نسخه‌های جدید ممکن است نیاز به نصب `net-tools` داشته باشد:

```bash
sudo apt install net-tools
```

```bash
iwconfig
```
اطلاعات کارت‌های وایرلس را نشان می‌دهد.

```bash
nmcli device status
```
وضعیت دستگاه‌های شبکه در NetworkManager را نشان می‌دهد.

### تست اتصال

```bash
ping 8.8.8.8
```
اتصال به آدرس مشخص‌شده را بررسی می‌کند.

```bash
ping google.com
```
هم اتصال و هم DNS را بررسی می‌کند.

```bash
traceroute google.com
```
مسیر رسیدن بسته‌ها به مقصد را نشان می‌دهد.

```bash
curl https://example.com
```
محتوای یک URL را دریافت می‌کند.

```bash
wget https://example.com/file.zip
```
فایل را دانلود می‌کند.

### پورت‌ها و اتصال‌ها

```bash
ss -tulnp
```
پورت‌های باز و برنامه‌های شنونده را نشان می‌دهد.

```bash
netstat -tulnp
```
دستور قدیمی‌تر برای دیدن پورت‌ها. ممکن است نیاز به `net-tools` داشته باشد.

```bash
lsof -i
```
اتصال‌های شبکه مربوط به پردازش‌ها را نشان می‌دهد.

### DNS

```bash
dig example.com
```
اطلاعات DNS یک دامنه را می‌گیرد.

```bash
nslookup example.com
```
راه ساده‌تر برای بررسی DNS.

```bash
host example.com
```
آدرس IP دامنه را نمایش می‌دهد.

---

## 10. فایروال و امنیت پایه سیستم

```bash
sudo ufw status
```
وضعیت فایروال UFW را نشان می‌دهد.

```bash
sudo ufw enable
```
فایروال را فعال می‌کند.

```bash
sudo ufw disable
```
فایروال را غیرفعال می‌کند.

```bash
sudo ufw allow 22/tcp
```
اتصال SSH را اجازه می‌دهد.

```bash
sudo ufw deny 23/tcp
```
پورت Telnet را مسدود می‌کند.

```bash
sudo ufw delete allow 22/tcp
```
یک قانون را حذف می‌کند.

```bash
sudo iptables -L -n -v
```
قوانین فایروال iptables را نمایش می‌دهد.

---

## 11. SSH و انتقال فایل

```bash
ssh user@192.168.1.10
```
به سیستم دیگر از راه SSH وصل می‌شود.

```bash
ssh -p 2222 user@server
```
اتصال SSH روی پورت غیرپیش‌فرض.

```bash
scp file.txt user@server:/home/user/
```
فایل را از سیستم فعلی به سرور انتقال می‌دهد.

```bash
scp user@server:/home/user/file.txt .
```
فایل را از سرور به مسیر فعلی دانلود می‌کند.

```bash
rsync -av folder/ user@server:/backup/folder/
```
انتقال و همگام‌سازی پوشه‌ها به شکل کارآمد.

```bash
ssh-keygen
```
کلید SSH می‌سازد.

```bash
ssh-copy-id user@server
```
کلید عمومی را روی سرور نصب می‌کند تا ورود بدون رمز ممکن شود.

---

## 12. فشرده‌سازی و آرشیو

```bash
tar -cvf archive.tar folder
```
از یک پوشه آرشیو tar می‌سازد.

```bash
tar -xvf archive.tar
```
آرشیو tar را استخراج می‌کند.

```bash
tar -czvf archive.tar.gz folder
```
آرشیو فشرده gzip می‌سازد.

```bash
tar -xzvf archive.tar.gz
```
آرشیو gzip را استخراج می‌کند.

```bash
zip -r archive.zip folder
```
پوشه را zip می‌کند.

```bash
unzip archive.zip
```
فایل zip را استخراج می‌کند.

---

## 13. Bash و اسکریپت‌نویسی پایه

### اجرای دستور پشت سر هم

```bash
mkdir test && cd test
```
دستور دوم فقط وقتی اجرا می‌شود که دستور اول موفق باشد.

```bash
command1 || command2
```
دستور دوم وقتی اجرا می‌شود که دستور اول شکست بخورد.

### متغیرها

```bash
name="Kali"
echo $name
```
یک متغیر می‌سازد و چاپ می‌کند.

### اسکریپت ساده

```bash
nano scan.sh
```

محتوا:

```bash
#!/bin/bash
echo "Starting scan"
ip addr
```

قابل اجرا کردن و اجرا:

```bash
chmod +x scan.sh
./scan.sh
```

### حلقه ساده

```bash
for ip in 192.168.1.{1..5}; do ping -c 1 $ip; done
```
چند IP را پشت سر هم ping می‌کند.

---

## 14. Git برای مدیریت پروژه‌ها

```bash
git init
```
یک مخزن Git جدید می‌سازد.

```bash
git status
```
وضعیت فایل‌ها را نشان می‌دهد.

```bash
git add file.txt
```
فایل را برای commit آماده می‌کند.

```bash
git add .
```
همه تغییرات مسیر فعلی را آماده می‌کند.

```bash
git commit -m "message"
```
تغییرات را ثبت می‌کند.

```bash
git log --oneline
```
تاریخچه commitها را خلاصه نشان می‌دهد.

```bash
git clone https://github.com/user/repo.git
```
یک پروژه را دانلود می‌کند.

```bash
git pull
```
آخرین تغییرات را از مخزن دریافت می‌کند.

```bash
git push
```
تغییرات محلی را به مخزن آنلاین می‌فرستد.

---

## 15. ابزارهای مهم Kali برای جمع‌آوری اطلاعات

این بخش برای تست امنیت قانونی و لابراتوار آموزشی است.

### Nmap

```bash
nmap 192.168.1.1
```
پورت‌های رایج یک میزبان را اسکن می‌کند.

```bash
nmap -sV 192.168.1.1
```
نسخه سرویس‌های در حال اجرا را تشخیص می‌دهد.

```bash
nmap -O 192.168.1.1
```
سیستم‌عامل هدف را حدس می‌زند.

```bash
nmap -A 192.168.1.1
```
اسکن کامل‌تر شامل نسخه سرویس، سیستم‌عامل و اسکریپت‌های پیش‌فرض.

```bash
nmap -p 1-65535 192.168.1.1
```
همه پورت‌ها را بررسی می‌کند.

```bash
nmap -oN result.txt 192.168.1.1
```
نتیجه را در فایل متنی ذخیره می‌کند.

```bash
nmap -sC -sV -oA scan 192.168.1.1
```
اسکن رایج برای تست امنیت و ذخیره خروجی در چند فرمت.

### Netcat

```bash
nc -vz 192.168.1.1 80
```
باز بودن یک پورت را بررسی می‌کند.

```bash
nc -lvp 4444
```
روی یک پورت گوش می‌دهد. فقط در محیط آزمایش قانونی استفاده شود.

```bash
nc 192.168.1.1 80
```
به یک پورت TCP وصل می‌شود.

### Whois

```bash
whois example.com
```
اطلاعات ثبت دامنه را نمایش می‌دهد.

### WhatWeb

```bash
whatweb https://example.com
```
تکنولوژی‌های احتمالی یک وب‌سایت را تشخیص می‌دهد.

### TheHarvester

```bash
theHarvester -d example.com -b bing
```
اطلاعات عمومی مرتبط با دامنه را از منابع عمومی جستجو می‌کند.

---

## 16. تحلیل وب و تست امنیت وب

فقط روی سایت‌ها یا برنامه‌هایی استفاده شود که اجازه تست دارید.

### Nikto

```bash
nikto -h http://192.168.1.10
```
وب‌سرور را برای پیکربندی‌های ضعیف و آسیب‌پذیری‌های شناخته‌شده بررسی می‌کند.

### Gobuster

```bash
gobuster dir -u http://192.168.1.10 -w /usr/share/wordlists/dirb/common.txt
```
مسیرها و پوشه‌های احتمالی وب‌سایت را جستجو می‌کند.

```bash
gobuster dns -d example.com -w subdomains.txt
```
زیر دامنه‌ها را با wordlist بررسی می‌کند.

### Dirsearch

```bash
dirsearch -u http://192.168.1.10
```
مسیرهای پنهان یا رایج را در وب‌سایت پیدا می‌کند.

### SQLMap

```bash
sqlmap -u "http://test.local/item.php?id=1" --batch
```
پارامتر URL را از نظر SQL Injection بررسی می‌کند.

```bash
sqlmap -u "http://test.local/item.php?id=1" --dbs --batch
```
در محیط مجاز، نام دیتابیس‌ها را تلاش می‌کند استخراج کند.

### Wafw00f

```bash
wafw00f https://example.com
```
وجود Web Application Firewall را بررسی می‌کند.

### Burp Suite

```bash
burpsuite
```
Burp Suite را اجرا می‌کند. برای تحلیل درخواست‌ها و پاسخ‌های وب، پروکسی مرورگر را روی `127.0.0.1:8080` تنظیم کنید.

---

## 17. وایرلس در Kali

فقط روی شبکه‌های خودتان یا با اجازه رسمی استفاده شود.

```bash
iw dev
```
کارت‌های وایرلس را نشان می‌دهد.

```bash
sudo airmon-ng
```
کارت‌های وایرلس قابل استفاده با Aircrack-ng را نمایش می‌دهد.

```bash
sudo airmon-ng start wlan0
```
حالت monitor mode را برای کارت وایرلس فعال می‌کند.

```bash
sudo airodump-ng wlan0mon
```
شبکه‌های وایرلس اطراف را نمایش می‌دهد.

```bash
sudo airmon-ng stop wlan0mon
```
monitor mode را متوقف می‌کند.

```bash
sudo systemctl restart NetworkManager
```
NetworkManager را بعد از تست وایرلس دوباره راه‌اندازی می‌کند.

---

## 18. شنود و تحلیل ترافیک شبکه

فقط برای شبکه‌های مجاز استفاده شود.

### Tcpdump

```bash
sudo tcpdump -i eth0
```
ترافیک کارت شبکه eth0 را نمایش می‌دهد.

```bash
sudo tcpdump -i eth0 port 80
```
ترافیک پورت 80 را فیلتر می‌کند.

```bash
sudo tcpdump -i eth0 -w capture.pcap
```
ترافیک را در فایل pcap ذخیره می‌کند.

```bash
tcpdump -r capture.pcap
```
فایل pcap را می‌خواند.

### Wireshark

```bash
wireshark
```
ابزار گرافیکی تحلیل بسته‌ها را اجرا می‌کند.

### Tshark

```bash
tshark -i eth0
```
نسخه خط فرمان Wireshark برای نمایش زنده بسته‌ها.

```bash
tshark -r capture.pcap
```
فایل pcap را در ترمینال تحلیل می‌کند.

---

## 19. رمزنگاری، هش و بررسی فایل

```bash
md5sum file.iso
```
هش MD5 فایل را می‌سازد.

```bash
sha256sum file.iso
```
هش SHA256 فایل را می‌سازد. برای بررسی سالم بودن دانلودها بهتر است.

```bash
gpg --gen-key
```
کلید GPG می‌سازد.

```bash
gpg -c secret.txt
```
یک فایل را با رمز عبور رمزنگاری می‌کند.

```bash
gpg secret.txt.gpg
```
فایل رمزنگاری‌شده را باز می‌کند.

```bash
openssl version
```
نسخه OpenSSL را نشان می‌دهد.

```bash
openssl rand -hex 16
```
یک مقدار تصادفی hex تولید می‌کند.

---

## 20. مدیریت پسورد و Wordlist در لابراتوار

### Wordlistهای رایج

```bash
ls /usr/share/wordlists/
```
wordlistهای نصب‌شده در کالی را نشان می‌دهد.

```bash
sudo gzip -d /usr/share/wordlists/rockyou.txt.gz
```
فایل rockyou را از حالت فشرده خارج می‌کند.

### John the Ripper

```bash
john hash.txt
```
هش‌های داخل فایل را در محیط مجاز تست می‌کند.

```bash
john --wordlist=/usr/share/wordlists/rockyou.txt hash.txt
```
از wordlist مشخص‌شده استفاده می‌کند.

```bash
john --show hash.txt
```
نتایج پیدا شده را نمایش می‌دهد.

### Hashcat

```bash
hashcat -I
```
دستگاه‌های قابل استفاده مانند CPU/GPU را نشان می‌دهد.

```bash
hashcat -m 0 hash.txt wordlist.txt
```
هش MD5 را با wordlist تست می‌کند.

```bash
hashcat --help
```
حالت‌های مختلف هش و گزینه‌ها را نشان می‌دهد.

---

## 21. Metasploit Framework

فقط در لابراتوار یا روی هدف دارای مجوز استفاده شود.

```bash
msfconsole
```
Metasploit را اجرا می‌کند.

```text
search smb
```
داخل Metasploit دنبال ماژول‌های مرتبط با SMB می‌گردد.

```text
use auxiliary/scanner/smb/smb_version
```
یک ماژول را انتخاب می‌کند.

```text
show options
```
گزینه‌های مورد نیاز ماژول را نشان می‌دهد.

```text
set RHOSTS 192.168.1.10
```
هدف را تعیین می‌کند.

```text
run
```
ماژول را اجرا می‌کند.

```text
back
```
از ماژول فعلی خارج می‌شود.

```text
exit
```
از Metasploit خارج می‌شود.

---

## 22. کار با Docker در Kali

```bash
docker --version
```
نسخه Docker را نشان می‌دهد.

```bash
sudo systemctl start docker
```
سرویس Docker را شروع می‌کند.

```bash
docker ps
```
کانتینرهای در حال اجرا را نشان می‌دهد.

```bash
docker ps -a
```
همه کانتینرها را نشان می‌دهد.

```bash
docker images
```
ایمیج‌های دانلودشده را نمایش می‌دهد.

```bash
docker run hello-world
```
یک کانتینر آزمایشی اجرا می‌کند.

```bash
docker stop CONTAINER_ID
```
کانتینر را متوقف می‌کند.

```bash
docker rm CONTAINER_ID
```
کانتینر را حذف می‌کند.

```bash
docker rmi IMAGE_ID
```
ایمیج را حذف می‌کند.

---

## 23. لاگ‌ها و عیب‌یابی سیستم

```bash
journalctl
```
لاگ‌های systemd را نشان می‌دهد.

```bash
journalctl -xe
```
خطاها و پیام‌های مهم اخیر را نمایش می‌دهد.

```bash
journalctl -u ssh
```
لاگ‌های مربوط به سرویس SSH را نشان می‌دهد.

```bash
dmesg
```
پیام‌های کرنل را نشان می‌دهد.

```bash
dmesg | tail
```
آخرین پیام‌های کرنل را نمایش می‌دهد.

```bash
sudo tail -f /var/log/auth.log
```
لاگ‌های احراز هویت را زنده دنبال می‌کند.

```bash
sudo tail -f /var/log/syslog
```
لاگ عمومی سیستم را زنده نمایش می‌دهد.

---

## 24. زمان‌بندی کارها

### Cron

```bash
crontab -e
```
وظایف زمان‌بندی‌شده کاربر فعلی را ویرایش می‌کند.

نمونه اجرای اسکریپت هر روز ساعت 2 شب:

```cron
0 2 * * * /home/kali/backup.sh
```

```bash
crontab -l
```
وظایف زمان‌بندی‌شده را نشان می‌دهد.

### At

```bash
at 14:30
```
یک دستور را برای ساعت مشخص‌شده زمان‌بندی می‌کند.

---

## 25. سطح متوسط: ترکیب دستورها

```bash
ip addr | grep inet
```
خروجی `ip addr` را فیلتر می‌کند و فقط خطوط دارای `inet` را نشان می‌دهد.

```bash
cat access.log | sort | uniq -c | sort -nr
```
خطوط تکراری لاگ را شمارش و مرتب می‌کند.

```bash
find . -type f -name "*.log" -exec grep -i "error" {} \;
```
در همه فایل‌های log مسیر فعلی دنبال خطا می‌گردد.

```bash
nmap -sV 192.168.1.0/24 -oN network_scan.txt
```
یک شبکه داخلی مجاز را اسکن و خروجی را ذخیره می‌کند.

```bash
ss -tulnp | grep LISTEN
```
پورت‌های در حالت شنود را نشان می‌دهد.

---

## 26. سطح پیشرفته: مسیر یادگیری عملی

### مرحله 1: تسلط بر لینوکس

دستورهای مهم:

```bash
ls cd pwd cat less grep find chmod chown ps systemctl journalctl
```

هدف: بتوانید فایل‌ها، دسترسی‌ها، سرویس‌ها و لاگ‌ها را مدیریت کنید.

### مرحله 2: شبکه

دستورهای مهم:

```bash
ip ss ping traceroute dig curl tcpdump nmap
```

هدف: بتوانید آدرس‌دهی، DNS، پورت‌ها، مسیرها و ترافیک را تحلیل کنید.

### مرحله 3: وب

ابزارهای مهم:

```bash
whatweb nikto gobuster dirsearch sqlmap burpsuite
```

هدف: شناخت سطح حمله وب، مسیرها، هدرها، فرم‌ها و آسیب‌پذیری‌های رایج در محیط مجاز.

### مرحله 4: تحلیل و مستندسازی

دستورهای مهم:

```bash
nmap -oA scan target
tcpdump -w capture.pcap
tee report.txt
script session.log
```

هدف: خروجی تست‌ها را ذخیره و گزارش‌پذیر کنید.

---

## 27. دستورهای مفید برای گزارش‌نویسی

```bash
script terminal-session.log
```
همه چیزهایی را که در ترمینال انجام می‌دهید ذخیره می‌کند. برای پایان:

```bash
exit
```

```bash
command | tee output.txt
```
خروجی را هم در ترمینال نشان می‌دهد و هم داخل فایل ذخیره می‌کند.

```bash
date +"%Y-%m-%d_%H-%M-%S"
```
تاریخ و ساعت مناسب برای نام فایل می‌سازد.

```bash
mkdir -p reports/$(date +%Y-%m-%d)
```
پوشه گزارش با تاریخ امروز می‌سازد.

---

## 28. دستورهای نصب ابزارهای رایج کالی

```bash
sudo apt install kali-linux-headless
```
مجموعه ابزارهای پایه بدون محیط گرافیکی کامل.

```bash
sudo apt install kali-tools-top10
```
ده ابزار معروف کالی را نصب می‌کند.

```bash
sudo apt install kali-linux-default
```
مجموعه پیش‌فرض ابزارهای کالی را نصب می‌کند.

```bash
sudo apt install kali-tools-web
```
ابزارهای تست امنیت وب را نصب می‌کند.

```bash
sudo apt install kali-tools-wireless
```
ابزارهای تست وایرلس را نصب می‌کند.

```bash
sudo apt install kali-tools-forensics
```
ابزارهای جرم‌یابی دیجیتال را نصب می‌کند.

```bash
sudo apt install kali-tools-passwords
```
ابزارهای بررسی و تست پسورد در محیط مجاز را نصب می‌کند.

---

## 29. اشتباهات رایج و راه‌حل‌ها

### Permission denied

اگر خطای دسترسی دیدید:

```bash
sudo command
```

یا سطح دسترسی فایل را بررسی کنید:

```bash
ls -l file
```

### Command not found

اگر دستور پیدا نشد:

```bash
which command
```

یا بسته را جستجو و نصب کنید:

```bash
apt search command
sudo apt install package
```

### شبکه کار نمی‌کند

```bash
ip addr
ip route
ping 8.8.8.8
ping google.com
cat /etc/resolv.conf
```

این ترتیب مشخص می‌کند مشکل از IP، مسیر، اینترنت یا DNS است.

### قفل شدن apt

```bash
ps aux | grep apt
```

اگر به‌روزرسانی دیگری در حال اجراست صبر کنید. حذف دستی lock فقط زمانی انجام شود که مطمئن باشید هیچ apt دیگری فعال نیست.

---

## 30. چک‌لیست تمرین از پایه تا پیشرفته

### سطح ابتدایی

- کار با `pwd`, `ls`, `cd`, `mkdir`, `touch`
- خواندن فایل با `cat`, `less`, `head`, `tail`
- کپی و انتقال با `cp`, `mv`
- حذف امن با `rm`
- نصب بسته با `apt`

### سطح متوسط

- جستجو با `find`, `grep`, `locate`
- مدیریت کاربر و دسترسی با `chmod`, `chown`, `usermod`
- مدیریت سرویس با `systemctl`
- بررسی شبکه با `ip`, `ss`, `ping`, `dig`
- ذخیره خروجی با `tee` و `-oN`

### سطح پیشرفته

- اسکریپت‌نویسی Bash
- تحلیل لاگ‌ها با `journalctl`, `grep`, `awk`, `sed`
- اسکن شبکه مجاز با `nmap`
- تحلیل ترافیک با `tcpdump` و Wireshark
- تست امنیت وب در لابراتوار با Burp Suite, Nikto, Gobuster, SQLMap
- گزارش‌نویسی و مستندسازی نتایج

---

## 31. نقشه راه پیشنهادی 30 روزه

### روزهای 1 تا 5

ترمینال، فایل‌ها، پوشه‌ها، دسترسی‌ها و نصب بسته‌ها را تمرین کنید.

### روزهای 6 تا 10

شبکه را یاد بگیرید: IP، DNS، پورت، route، ping، curl و ss.

### روزهای 11 تا 15

Nmap، Netcat، Whois، WhatWeb و ذخیره خروجی‌ها را تمرین کنید.

### روزهای 16 تا 20

وب‌اپلیکیشن آزمایشی مثل DVWA یا Juice Shop را در لابراتوار اجرا کنید و با Burp, Nikto و Gobuster تمرین کنید.

### روزهای 21 تا 25

لاگ‌ها، tcpdump، Wireshark و گزارش‌نویسی را تمرین کنید.

### روزهای 26 تا 30

یک سناریوی کامل لابراتوار بسازید: شناسایی، اسکن، تحلیل، مستندسازی، و نوشتن گزارش نهایی.

---

## 32. چند دستور طلایی

```bash
man command
```
بهترین منبع یادگیری هر دستور.

```bash
command --help
```
راهنمای سریع.

```bash
sudo !!
```
دستور قبلی را با sudo اجرا می‌کند.

```bash
history | grep nmap
```
دستورهای قبلی مرتبط با nmap را پیدا می‌کند.

```bash
alias ll='ls -la'
```
یک میانبر برای دستور طولانی می‌سازد.

```bash
source ~/.bashrc
```
تنظیمات Bash را دوباره بارگذاری می‌کند.

---

## نتیجه

برای یادگیری Kali Linux، اول باید لینوکس عمومی و شبکه را خوب یاد بگیرید. بعد وارد ابزارهای امنیتی شوید. ابزارهای کالی زمانی ارزشمند می‌شوند که بدانید خروجی آن‌ها چه معنی دارد، چگونه آن را تأیید کنید، و چگونه به شکل قانونی و اخلاقی گزارش بنویسید.

مسیر درست:

```text
Linux Basics -> Networking -> Scripting -> Recon -> Web Testing -> Traffic Analysis -> Reporting
```

