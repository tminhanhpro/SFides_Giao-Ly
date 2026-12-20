# SFides — Quick User Guide (English)

SFides is a **catechism class management** app that runs entirely on your own computer (no internet needed). This guide walks through the most common tasks. Screenshots use sample data and show the English interface. A Vietnamese version is in `HUONG-DAN-SU-DUNG.md`.

> Installing and the warnings on first launch: see `HUONG-DAN-MO-APP-LAN-DAU.md` (Vietnamese).
> Backing up and restoring data: see `HUONG-DAN-SAO-LUU-KHOI-PHUC.md` (Vietnamese).

**Language note.** Button names below are the English names shown in the app. Student names, the parish name and anything you type are never translated. **Printed A4 pages and certificates are always in Vietnamese**, even when the app is set to English.

---

## 1. First launch

The first time you open SFides it asks for the **parish details** and creates the **administrator account** (the person with full access). Fill in the fields marked `*`, use a password of at least 6 characters, then press **Get started**.

![First-run screen](anh/en/01-lan-dau.png)

> Is this a catechist's computer, or a second administrator computer? Do not create a new account: use the **Receive from the shared folder…** or **Receive data from the administrator’s computer…** button at the bottom of the form (see section 8.1).

The app then shows the **emergency recovery key**. If you ever forget the administrator password, this is the only way back in.

![Emergency recovery key](anh/en/02-khoa-khoi-phuc.png)

1. Press **Download key file** (or **Copy**).
2. Keep the file on a USB drive or another safe place. **Do not send it to anyone.**
3. Tick **I have saved the key file somewhere safe**, then press **Continue**.

---

## 2. Signing in

Each time you open the app, sign in with your username and password.

![Sign in](anh/en/03-dang-nhap.png)

- Forgot a **catechist** password: ask the administrator (or the Head of Catechesis) to reset it in **Accounts** (see section 7).
- Lost the **administrator** password: press **Lost the administrator password?**, load the key file (or paste the `SFID-…` code), then enter a new username and password. The app issues a new key; save it as you did the first time.

---

## 3. The main screen

The interface has three areas: the **left menu**, the **top bar** and the **content area**.

![Main screen](anh/en/04-man-hinh-chinh.png)

**The left menu** has two groups:

| Group | Item | Use it for |
|---|---|---|
| Catechism | **Catechism Classes** | classes, students, attendance, grades, exams, schedule |
| | **Events** | camps, performances, charity… from planning to final accounts |
| | **Register** | entering catechism registration forms, approving and placing students in classes |
| System | **Sync** | moving data between computers (administrators, the Head and the Deputy Head of Catechesis only) |
| | **Accounts** | managing users (administrators and the Head of Catechesis only) |
| | **Device Check** | testing the camera, printing, shared folder… |

Use the collapse button at the top left to shrink the menu to a column of icons when you need more room. The **Household register** opens from the **Household register** button on the **Students** tab (section 4). Catechists only see the items they are allowed to use.

**The top bar** shows the name of the current section and the parish, the **light/dark** button, the **language** button 🌐, and the signed-in user. Press the user name to open a small menu with **Change password** and **Sign out**.

### Light / dark and language

![Mode and language buttons](anh/en/14-nut-sang-toi-ngon-ngu.png)

- The **Dark** (or **Light**) button switches the colour mode for the whole app. The first time, the app follows your Windows/macOS setting.
- The **Tiếng Việt** (or **English**) button switches the interface between Vietnamese and English.
- Your choice is **remembered on this computer only** and is not synced to other computers, so each computer picks its own.

![Dark mode](anh/en/13-che-do-toi.png)

![Switching language](anh/en/15-doi-ngon-ngu.png)

### Keyboard

| Key | What it does |
|---|---|
| **Tab** (first press after opening) | shows the **Skip to main content** link; press Enter to jump straight to the content |
| **Alt+1 … Alt+6** | opens the menu items in the order they are shown (Alt+1 is the first) |
| **← →** (on a sub-tab) | moves between sub-tabs; **Home** and **End** go to the first and last |
| **↓ ↑** (in the **Actions** menu) | moves between commands |
| **Esc** | closes the open dialog; in the **Actions** menu and the user menu it closes the menu while the cursor is inside the menu (opened with ↓). If you opened a menu with the mouse, press its button again or click outside to close it |

---

## 4. Classes and students

Open **Catechism Classes**. At the top is the **Catechism Classes** drop-down to choose the class you are working in, with the **Actions** button next to it. Everything below follows the class you have selected.

**Actions** groups the class commands: **New class**, **Assign catechists**, **Edit class**, **Delete class** (deleting a class is sensitive, so the app asks for your own password; commands you are not allowed to use do not appear).

Under the class selector are **four statistic tiles**, calculated from the class's real data:

| Tile | Meaning |
|---|---|
| **Enrollment** | number of students in the class |
| **Attendance rate** | share of students present, from the sessions already recorded |
| **Year average** | average grade of the students who already have grades |
| **Lessons** | number of lessons written and the date of the latest one |

With no data yet a tile shows **—** and a short hint; that is not an error.

Below are **six sub-tabs**: **Attendance**, **Lessons**, **Students**, **Grades**, **Exams**, **Schedule**. Press a tab to switch; tabs you are not allowed to use do not appear.

**Adding students** (on the **Students** tab) can be done three ways:

1. **+ Add student** or **+ Full profile**: type them in. The full profile also holds family/parent details. Input errors are shown right under each field.
2. **Import Excel**: press **Download template**, fill it in, then choose the file again. The app reports errors row by row and lets you **preview** before saving.
3. **Household register**: manage households and their members; pick a member and the details fill in automatically. Catechists only see the households of their own students and the households in the **same zone and group** as those students, and can only view them, not add or edit households. A class with no students yet shows no households; enter the details by hand instead.

The app warns you about duplicate students (same name, date of birth and class).

The student list has a filter bar (search by name, saint name or household; filter by parish zone and group) that stays above the table. **Press a row to open the student's profile.**

![Students tab](anh/en/05-hoc-vien.png)

At the bottom of this tab are **Automatic promotion** (move the whole class up to the next class, keeping last year's data) and **Sync sacraments to household register**. Printing QR cards, printing the class list and bulk certificates are here too.

---

## 5. Attendance, grades, exams, schedule

Each item below is a sub-tab of the selected class.

- **Attendance** (the **Attendance** tab): press **Today’s attendance** to mark by hand, or **Scan attendance QR** to scan QR cards with the camera (the first time, the computer asks for camera permission; choose Allow).
- **Grades** (the **Grades** tab): switch between **Sem 1**, **Sem 2** and **Full year**; enter Oral, 15 min, Midterm and Final exam scores. **Lock Sem 1 / Lock Sem 2** closes the grades for that semester; **Print report cards** prints the sheet sent home to parents.

  ![Grades](anh/en/06-bang-diem.png)

- **Exams** (the **Exams** tab): keep a **question bank** (multiple choice, essay, true/false; filter by level, class, lesson, difficulty) and **Generate exam** (picks questions by difficulty, shuffles them, and stores the exact text so it can be reprinted identically).

  ![Exams](anh/en/09-khao-thi.png)

- **Schedule** (the **Schedule** tab): **+ Add session**, **Copy schedule**, **Print schedule (A4)**.

  ![Schedule](anh/en/10-lich-hoc.png)

**Deleting needs a password.** When a **Catechist** or a **Youth leader** deletes a lesson, a schedule entry or a question in the bank, or chooses **Overwrite** while **Copying a schedule**, the app asks for **your own password** (not the administrator’s) after the confirmation step. A wrong password, or **Cancel**, deletes nothing. Administrators, the Head of Catechesis and the Deputy Head are not asked again for these actions. Deleting a student and bulk-deleting questions ask everyone for their own password.

---

## 6. Events and registration

**Events:** activities appear as cards with a status badge and a progress bar; switch between calendar view and list. Press **New activity** to create one, filter by type and status, and press **Details →** to manage that activity's members, attendance, tasks, income and expenses, surveys, medical notes, announcements and photo library.

![Events](anh/en/11-su-kien.png)

**Register:** SFides has no page for parishioners to submit forms themselves. The person in charge presses **+ Enter form** to enter a form on their behalf, then approves it and places the student in a class (forms can be grouped for printing).

![Catechism registration](anh/en/12-dang-ky.png)

---

## 7. Accounts and permissions

Press **Accounts** in the left menu to see the list, **+ Add account**, **Edit**, **Reset password** (or lock an account). There are six roles:

| Role | Permissions | Who creates / edits the account |
|---|---|---|
| **Administrator** | everything, including managing all accounts and the **Recovery key** | Administrator |
| **Head of Catechesis** | can do everything about catechism that an administrator can (all classes, events, Household register, sync); does not manage Administrator and Head accounts | Administrator |
| **Deputy Head of Catechesis** | like the Head for classes, events, Household register and sync; does not see the **Accounts** item | Administrator |
| **Catechist** | sees and edits only the classes assigned to them; in the Household register, only views households in the same zone and group as their students | Administrator or Head of Catechesis |
| **Youth leader** | works only in the activities assigned to them | Administrator or Head of Catechesis |
| **Board (view only)** | can look at classes and registration forms, cannot change anything | Administrator |

The Head of Catechesis only sees and manages Catechist and Youth leader accounts. The role list in the add-account form shows only the roles you may create.

![Account management](anh/en/07-tai-khoan.png)

- A new account, or one whose password was just reset, is **forced to change its password** at the first sign-in.
- To let a catechist see a class, select the class and press **Assign catechists** (under **Actions**).
- Catechists and Youth leaders must enter their own password to delete data (see the end of section 5).

---

## 8. Syncing between computers

SFides has no server, so syncing is **manual**. Press **Sync** in the left menu (administrators and the Head of Catechesis):

![Manual sync](anh/en/08-dong-bo.png)

- **Export everything** or **Export changes only** creates a `.sfides` package.
- On the other computer press **Import package…**: the app lets you **preview** the changes, choose which version to keep for conflicting rows, and only then **Apply**. Your data is backed up automatically before importing.
- The Windows/Mac versions also offer **Sync through a shared folder** (Google Drive, OneDrive, Dropbox): every computer picks the same folder and presses **Sync now**; wait for the cloud service to finish syncing between the two computers' turns.

> A `.sfides` package contains student and account information. Only send it to authorized people.

### 8.1. Automatic sync through the shared folder (Windows/Mac versions)

The **Sync through a shared folder** box has a built-in **Sync setup guide (A to Z)**: press **View guide** to read every step inside the app. In short:

1. Create (or pick) **one shared folder** in Google Drive / OneDrive / Dropbox, and use that same folder on every computer. The steps for each service are in part B (Google Drive), B2 (OneDrive) and B3 (Dropbox) of the guide in the app.
2. On the administrator's computer: press **Choose folder…**, then **Sync now**. Wait until the cloud service has finished uploading.
3. On another computer: pick the same folder and press **Sync now** to receive the data.
4. Catechists do not have the Sync menu: their computer is set up once on the first-launch screen (section D of the guide in the app) — type the username given by the administrator, then press **Receive from the shared folder…**. Afterwards the computer receives the data of the classes assigned to them every 30 minutes while the app is open.

**Setting up a new computer.** Instead of creating a new administrator, the first-launch screen has two buttons: **Receive from the shared folder…** (Windows/Mac versions; enter your username, then pick the shared folder and the app finds your own package) and **Receive data from the administrator’s computer…** (choose the `.sfides` file sent by the administrator; for a second administrator computer or when there is no shared folder). A catechist computer set up from a file receives the data only once and does not sync automatically.

**Checking the chosen folder.** Under the folder path there are two small buttons, available only once a folder is chosen: **Open selected folder** opens the shared folder in File Explorer (Windows) or Finder (Mac) so you can see whether the `.sfides` files have arrived; **Copy path** copies the path to the clipboard so you can send it to the other person setting up. Example paths on Windows: Google Drive `G:\My Drive\SFides-DongBo`; OneDrive `C:\Users\your-name\OneDrive\SFides-DongBo`; Dropbox `C:\Users\your-name\Dropbox\SFides-DongBo`. The drive letter and user name on your computer will differ; Mac paths are in the guide in the app.

**Automatic sync schedule.** Right below the folder box: tick **Turn on the automatic sync schedule**, choose the type (every day, selected weekdays, or every N minutes), enter the time, then press **Save schedule**. Press **Run now** to try one run. The schedule only runs while the app is open; if you open the app later than the set time it makes up one run; it never runs while you are typing data in. The **Last run** line shows the result.

**Sync log.** Press **View log** (under the schedule) to see who sent a package, when, how many rows were added, changed or deleted, which rows were blocked because they are outside the sender's permissions, and every automatic decision made by the conflict rules. The 50 most recent entries are shown. Only Administrators, the Head of Catechesis and the Deputy Head see it (the same people who have the **Sync** menu).

**When Drive is disconnected or the folder cannot be used.** Under the folder path the app shows a red bar (yellow if the folder is read-only) that explains the cause and what to do:

| Notice | Usually means | What to do |
|---|---|---|
| The shared folder cannot be reached — Drive may be disconnected | no internet, the Drive app is not running or not signed in, an external drive was unplugged | open the Drive app, check the internet, plug the drive in again, wait, then press **Check again** |
| The shared folder no longer exists | the folder was deleted, renamed or moved | wait for Drive to be ready; if it was moved, press **Choose folder…** and pick it again |
| No permission to access the shared folder | the computer account has no permission | grant read and write permission, or pick another folder |
| The shared folder is read-only and cannot be written to | the folder is shared as view-only | ask for edit permission; this computer can still receive other computers' packages |
| The drive is out of free space | the disk or the Drive account is full | free up space, then press **Check again** |
| The shared folder is busy | another program is using the folder | wait a few minutes, then press **Sync now** again |

The data on this computer is **not lost** when the folder has a problem: once the folder works again, press **Sync now** or wait for the schedule. **Sync now** always checks the folder first and stops at once with an explanation if the folder cannot be used; if packages were received but this computer's own package could not be written yet, the app says "This device’s package could not be written yet" instead of reporting success.

---

## 9. Good habits

1. **Keep the recovery key file** somewhere safe (section 1).
2. **Back up outside the computer** (USB or cloud) regularly, because the app only keeps backups on this same computer. How: `HUONG-DAN-SAO-LUU-KHOI-PHUC.md` (Vietnamese).
3. Change a temporary password as soon as you get an account (press your name at the top → **Change password**).
4. Close the app properly before shutting the computer down or copying its data.

## Device Check (camera, shared folder, printing, drag and drop, Save as PDF)

Press **Device Check** in the left menu to quickly test five things that depend on your computer. Do each test, press **Pass** or **Fail**, then **Copy report** and send it when you need support. The shared-folder test needs two computers pointing at the same Drive folder; press **Delete test files** when you are done.
