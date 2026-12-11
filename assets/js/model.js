class Info {
    constructor() {
        this.fullname = 'Adrian A. Jaspio';
        this.Degree = 'Bachelor of Science In Information System';
        this.Email = 'adrianjaspio@gmail.com';
        this.website = { Name: 'adrian1612.github.io', Link: 'https://adrian1612.github.io' };
        this.profile = '/assets/img/profile.jpg';
        this.banner = '/assets/img/banner4.jpg';
        this.AboutPicture = '/assets/img/CloseUpSide2.1.png';
        this.social = [
            { 
                Name: 'facebook', 
                Link: 'https://www.facebook.com/adrian.jaspio.7', 
                Icon: 'bi bi-facebook',
                Class: 'facebook'
            }, 
            { 
                Name: 'linkedin', 
                Link: 'https://www.linkedin.com/in/adrian-jaspio-a61923188/', 
                Icon: 'bi bi-linkedin',
                Class: 'linkedin'
            },
            { 
                Name: 'youtube', 
                Link: 'https://www.youtube.com/codetechnique',
                Icon: 'bi bi-youtube',
                Class: 'youtube'
            },
        ];
        this.education = [{
            Degree: 'Bachelor of Science in Information System',
            School: 'Calayan Educational Foundation Inc.',
            Year: '2017',
            Address: 'Red-V Lucena City, Philippines.'
        },
        {
            Degree: 'Secondary',
            School: 'Lucena City National Highschool',
            Year: '2012',
            Address: 'Brgy. Ibabang Dupay, Red-V Lucena City, Philippines.'
        },
        {
            Degree: 'Primary',
            School: 'East VIII Elementary School',
            Year: '2008',
            Address: 'Lucena Heights Subdivision, Iba, Dupay, Lucena City, Quezon'
        }];
        this.workExperience = [{
            Company: 'VERTERE GLOBAL SOLUTION',
            Description: 'Works across software analysis, design, development, and maintenance, translating business needs into technical solutions. The role involves collaborating with stakeholders, supporting development quality, and considering scalability, security, and maintainability.',
            Position: 'Programmer/Analyst S3',
            Duration: 'Apr 2025 - Present',
            Address: 'MAKATI CITY'
        },{
            Company: 'MAYO HOLDINGS AND CONSTRUCTION (MHC), INC.',
            Description: 'Oversaw the company’s Management Information Systems, supporting reliable operations, data security, and system efficiency. Responsibilities included IT infrastructure, database improvements, supervision of programmers and IT specialists, and aligning technology initiatives with business objectives.',
            Position: 'MIS Supervisor',
            Duration: 'Jul 2024 - Mar 2025',
            Address: 'KM 94 Brgy Milagrosa Calamba city, Laguna'
        }, {
            Company: 'MAYO HOLDINGS AND CONSTRUCTION (MHC), INC.',
            Description: 'Took on expanded responsibilities in system architecture, code optimization, and mentoring junior developers. Contributed to designing and implementing complex features, improving development workflows, and maintaining code quality in C# and ASP.NET MVC applications.',
            Position: 'Senior Programmer',
            Duration: 'September 2023',
            Address: 'KM 94 Brgy Milagrosa Calamba city, Laguna'
        }, {
            Company: 'MAYO HOLDINGS AND CONSTRUCTION (MHC), INC.',
            Description: 'Developed and maintained web applications using C# and ASP.NET MVC across frontend and backend layers. Worked on UI-to-database integration, troubleshooting, code optimization, and collaboration with other teams to deliver business software.',
            Position: 'Fullstack Programmer',
            Duration: 'April 2021',
            Address: 'KM 94 Brgy Milagrosa Calamba city, Laguna'
        }, {
            Company: 'Royal Star Appliance Marketing Inc.',
            Description: 'Handled programming assignments based on business needs, updated and expanded existing applications, debugged software, and supported database creation and administration.',
            Position: 'Application Programmer',
            Duration: '2020 - 2021',
            Address: 'Brgy. Parian Calamba City, Laguna'
        }];
        this.skills = [
            { Name: 'C# / .NET' },
            { Name: 'ASP.NET MVC' },
            { Name: 'Blazor Server / WebAssembly' },
            { Name: 'RESTful APIs' },
            { Name: 'JWT Authentication' },
            { Name: 'Dependency Injection' },
            { Name: 'SQL Server' },
            { Name: 'JavaScript' },
            { Name: 'jQuery' },
            { Name: 'CSS' },
            { Name: 'Knockout.js' },
            { Name: 'Moment.js' },
            { Name: 'Windows Application Development' },
            { Name: 'WordPress / CMS' }
        ];
        this.nugetPublished = [
            { Title: 'AJDBLib.Core', Link: 'https://www.nuget.org/packages/AJDBLib.Core/1.1.0', Icon: 'fa-solid fa-database', Version: '1.1.0' },
            { Title: 'AJDBLib.Core.DependencyInjection', Link: 'https://www.nuget.org/packages/AJDBLib.Core.DependencyInjection/1.1.0', Icon: 'fa-solid fa-plug', Version: '1.1.0' },
            { Title: 'AJDBLib.Core.SqlServer', Link: 'https://www.nuget.org/packages/AJDBLib.Core.SqlServer/1.1.0', Icon: 'fa-solid fa-server', Version: '1.1.0' },
            { Title: 'AJDBLib.Core.PostgreSql', Link: 'https://www.nuget.org/packages/AJDBLib.Core.PostgreSql/1.1.0', Icon: 'fa-solid fa-database', Version: '1.1.0' },
            { Title: 'AJDBLib.Core.MySql', Link: 'https://www.nuget.org/packages/AJDBLib.Core.MySql/1.1.0', Icon: 'fa-solid fa-database', Version: '1.1.0' },
            { Title: 'AJDBLib.Core.SQLite', Link: 'https://www.nuget.org/packages/AJDBLib.Core.SQLite/1.1.0', Icon: 'fa-solid fa-database', Version: '1.1.0' },
            { Title: 'AJDBLib.FileDB', Link: 'https://www.nuget.org/packages/AJDBLib.FileDB/1.1.0', Icon: 'fa-solid fa-folder-open', Version: '1.1.0' }
        ];
        this.Projects = [{
            Title: 'Program Management System',
            Description: 'A centralized portal for related business applications, bringing together project, employee, client, dashboard, and reporting functions.',
            Imgs: [
                { title: 'Profile', src: '/assets/img/Projects/PMS/Profile.png' },
                { title: 'Dashboard', src: '/assets/img/Projects/PMS/Dashboard.png' },
                { title: 'Login', src: '/assets/img/Projects/PMS/Login.png' },
            ]
        }, {
            Title: 'HR Management System',
            Description: 'A web-based HR application covering company structure, employee records, holidays, employee separation, and reporting.',
            Imgs: [
                { title: 'Dashboard', src: '/assets/img/Projects/HRMS/Dashboard.png' },
                { title: 'Employees', src: '/assets/img/Projects/HRMS/Employees.png' },
            ]
        }, {
            Title: 'Gatepass Management System',
            Description: 'A web-based workflow for monitoring company assets and managing gatepass requests and approvals.',
            Imgs: [
                { title: 'Dashboard', src: '/assets/img/Projects/Gatepass/Dashboard.png' },
                { title: 'For Approval', src: '/assets/img/Projects/Gatepass/ForApproval.png' },
            ]
        },{
            Title: 'Accounting System',
            Description: 'A web-based accounting application with journal and chart-of-account functionality.',
            Imgs: [
                { title: 'Journal', src: '/assets/img/Projects/AccountingSystem/Journal.png' },
                { title: 'Chart of Account', src: '/assets/img/Projects/AccountingSystem/ChartOfAccount.png' },
            ]
        },{
            Title: 'Attendance System',
            Description: 'A web-based timekeeping application for employee attendance tracking.',
            Imgs: [
                { title: 'Employee', src: '/assets/img/Projects/Attendance/PerEmployee.png' },
                { title: 'Dashboard', src: '/assets/img/Projects/Attendance/Dashboard.png' },
            ]
        },{
            Title: 'Purchasing',
            Description: 'A purchasing application supporting supplier information and procurement workflows.',
            Imgs: [
                { title: 'Supplier', src: '/assets/img/Projects/Purchasing/Supplier.png' },
            ]
        },]
        this.randomInterval = function () {
            var min = 1500, max = 5000;
            return Math.floor(Math.random() * (max - min + 1) + min);
        }
    }
}

function Model() {
    var self = this;
    self.Info = new Info();
}

ko.applyBindings(new Model());
